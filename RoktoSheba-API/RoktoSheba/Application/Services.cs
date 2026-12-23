using RoktoSheba.Domain;
namespace RoktoSheba.Application;

public static class BloodRules
{
    public const int GapDays = 120;

    // Red cell compatibility
    public static bool CanGive(BloodGroup donor, BloodGroup patient)
    {
        string d = donor.ToString(), p = patient.ToString();
        string dType = d[..^8], pType = p[..^8]; // "Positive"/"Negative" = 8 chars
        bool abo = dType == "O" || dType == pType || pType == "AB";
        bool rh = d.EndsWith("Negative") || p.EndsWith("Positive");
        return abo && rh;
    }

    public static bool IsEligible(Donor x, DateOnly? last, DateOnly on) =>
        x.IsAvailable && x.WeightKg >= 50
        && x.DateOfBirth <= on.AddYears(-18) && x.DateOfBirth > on.AddYears(-61)
        && (last is null || Math.Abs(on.DayNumber - last.Value.DayNumber) >= GapDays);
}

public abstract class CrudService<T>(IRepository<T> repo, IFileStorage files) where T : BaseEntity
{
    public async Task<T> GetAsync(int id) =>
        await repo.FindAsync(id) ?? throw new NotFoundException($"{typeof(T).Name} {id} not found.");

    protected async Task<T> SaveAsync(T entity, Photo? photo, bool isNew)
    {
        var old = entity.PhotoPath;
        if (photo is not null) entity.PhotoPath = await files.SaveAsync(photo);
        if (isNew) repo.Add(entity);
        await repo.SaveAsync();
        if (photo is not null) files.Delete(old);
        return entity;
    }

    protected async Task RemoveAsync(T entity)
    {
        repo.Remove(entity);
        await repo.SaveAsync();
        files.Delete(entity.PhotoPath);
    }
}

public class DonorService(IRepository<Donor> repo, IRepository<Donation> donations, IFileStorage files)
    : CrudService<Donor>(repo, files)
{
    public async Task<List<DonorView>> ListAsync(BloodGroup? group = null, string? district = null)
    {
        var donors = await repo.ListAsync(d => (group == null || d.BloodGroup == group)
                                             && (district == null || d.District == district));
        var history = await donations.ListAsync();
        var today = DateOnly.FromDateTime(DateTime.Today);
        return donors.Select(d =>
        {
            var dates = history.Where(h => h.DonorId == d.Id).Select(h => (DateOnly?)h.DonatedOn);
            var last = dates.Append(d.LastDonationDate).Max();
            return new DonorView(d, last, BloodRules.IsEligible(d, last, today));
        }).ToList();
    }

    public Task<Donor> CreateAsync(DonorInput i, Photo? p) => SaveAsync(Map(i, new Donor()), p, true);

    public async Task<Donor> UpdateAsync(int id, DonorInput i, Photo? p)
    {
        var x = await GetAsync(id);
        if (x.BloodGroup != i.BloodGroup && (await donations.ListAsync(d => d.DonorId == id)).Count > 0)
            throw new BusinessException("Blood group cannot change after a donation.");
        return await SaveAsync(Map(i, x), p, false);
    }

    public async Task DeleteAsync(int id)
    {
        var x = await GetAsync(id);
        if ((await donations.ListAsync(d => d.DonorId == id)).Count > 0)
            throw new BusinessException("Donor has donation history.");
        await RemoveAsync(x);
    }

    private static Donor Map(DonorInput i, Donor x)
    {
        (x.FullName, x.Phone, x.District, x.Gender, x.BloodGroup, x.DateOfBirth) =
            (i.FullName, i.Phone, i.District, i.Gender, i.BloodGroup, i.DateOfBirth);
        (x.WeightKg, x.HeightCm, x.Latitude, x.Longitude, x.IsAvailable, x.LastDonationDate) =
            (i.WeightKg, i.HeightCm, i.Latitude, i.Longitude, i.IsAvailable, i.LastDonationDate);
        return x;
    }
}

public class RequestService(IRepository<BloodRequest> repo, IRepository<Donation> donations,
    DonorService donors, IFileStorage files) : CrudService<BloodRequest>(repo, files)
{
    public Task<List<BloodRequest>> ListAsync() => repo.ListAsync();

    public async Task<List<DonorView>> MatchesAsync(int id)
    {
        var r = await GetAsync(id);
        if (r.Status != RequestStatus.Open) return [];
        return (await donors.ListAsync(district: r.District))
            .Where(v => v.IsEligible && BloodRules.CanGive(v.Donor.BloodGroup, r.BloodGroup)).ToList();
    }

    public Task<BloodRequest> CreateAsync(RequestInput i, Photo? p) => SaveAsync(Map(i, new BloodRequest(), 0), p, true);

    public async Task<BloodRequest> UpdateAsync(int id, RequestInput i, Photo? p)
    {
        var x = await GetAsync(id);
        int given = (await donations.ListAsync(d => d.BloodRequestId == id)).Count;
        if (given > 0 && x.BloodGroup != i.BloodGroup)
            throw new BusinessException("Blood group cannot change after a donation.");
        return await SaveAsync(Map(i, x, given), p, false);
    }

    public async Task DeleteAsync(int id)
    {
        var x = await GetAsync(id);
        if ((await donations.ListAsync(d => d.BloodRequestId == id)).Count > 0)
            throw new BusinessException("Request has donations.");
        await RemoveAsync(x);
    }

    private static BloodRequest Map(RequestInput i, BloodRequest x, int given)
    {
        (x.PatientName, x.Hospital, x.District, x.ContactPhone, x.BloodGroup) =
            (i.PatientName, i.Hospital, i.District, i.ContactPhone, i.BloodGroup);
        (x.BagsNeeded, x.NeededDate, x.NeededTime, x.IsUrgent) = (i.BagsNeeded, i.NeededDate, i.NeededTime, i.IsUrgent);
        x.Status = i.IsCancelled ? RequestStatus.Cancelled
            : given >= i.BagsNeeded ? RequestStatus.Fulfilled : RequestStatus.Open;
        return x;
    }
}

public class DonationService(IRepository<Donation> repo, IRepository<Donor> donors,
    IRepository<BloodRequest> requests, IFileStorage files) : CrudService<Donation>(repo, files)
{
    public Task<List<Donation>> ListAsync() => repo.ListAsync();

    public async Task<Donation> CreateAsync(DonationInput i, Photo? p)
    {
        var donor = await donors.FindAsync(i.DonorId) ?? throw new NotFoundException("Donor not found.");
        var request = await requests.FindAsync(i.BloodRequestId) ?? throw new NotFoundException("Request not found.");
        if (request.Status != RequestStatus.Open) throw new BusinessException("Request is not open.");
        if (!BloodRules.CanGive(donor.BloodGroup, request.BloodGroup)) throw new BusinessException("Incompatible blood group.");
        await CheckDateAsync(donor, i.DonatedOn, 0);
        int given = (await repo.ListAsync(d => d.BloodRequestId == request.Id)).Count;
        if (given + 1 >= request.BagsNeeded) request.Status = RequestStatus.Fulfilled;
        var x = new Donation { DonorId = donor.Id, BloodRequestId = request.Id };
        return await SaveAsync(Map(i, x), p, true); // same DbContext: one transaction
    }

    // Donor and request stay fixed on update
    public async Task<Donation> UpdateAsync(int id, DonationInput i, Photo? p)
    {
        var x = await GetAsync(id);
        var donor = (await donors.FindAsync(x.DonorId))!;
        await CheckDateAsync(donor, i.DonatedOn, id);
        return await SaveAsync(Map(i, x), p, false);
    }

    public async Task DeleteAsync(int id)
    {
        var x = await GetAsync(id);
        var request = (await requests.FindAsync(x.BloodRequestId))!;
        int left = (await repo.ListAsync(d => d.BloodRequestId == request.Id && d.Id != id)).Count;
        if (request.Status == RequestStatus.Fulfilled && left < request.BagsNeeded) request.Status = RequestStatus.Open;
        await RemoveAsync(x);
    }

    private async Task CheckDateAsync(Donor donor, DateOnly on, int ignoreId)
    {
        if (on > DateOnly.FromDateTime(DateTime.Today)) throw new BusinessException("Date is in the future.");
        var others = await repo.ListAsync(d => d.DonorId == donor.Id && d.Id != ignoreId);
        var dates = others.Select(d => (DateOnly?)d.DonatedOn).Append(donor.LastDonationDate);
        if (dates.Any(d => !BloodRules.IsEligible(donor, d, on))) throw new BusinessException("Donor is not eligible on this date.");
        if (!BloodRules.IsEligible(donor, null, on)) throw new BusinessException("Donor is not eligible.");
    }

    private static Donation Map(DonationInput i, Donation x)
    {
        (x.DonatedOn, x.VolumeMl, x.ReceiptNumber, x.Notes) = (i.DonatedOn, i.VolumeMl, i.ReceiptNumber, i.Notes);
        return x;
    }
}
