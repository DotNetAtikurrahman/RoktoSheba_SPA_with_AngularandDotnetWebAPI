using System.Linq.Expressions;
using Microsoft.EntityFrameworkCore;
using RoktoSheba.Application;
using RoktoSheba.Domain;
namespace RoktoSheba.Infrastructure;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<Donor> Donors => Set<Donor>();
    public DbSet<BloodRequest> BloodRequests => Set<BloodRequest>();
    public DbSet<Donation> Donations => Set<Donation>();

    protected override void OnModelCreating(ModelBuilder b)
    {
        b.Entity<Donor>().Property(x => x.WeightKg).HasPrecision(5, 2);
        b.Entity<Donation>().HasOne<Donor>().WithMany().HasForeignKey(x => x.DonorId).OnDelete(DeleteBehavior.Restrict);
        b.Entity<Donation>().HasOne<BloodRequest>().WithMany().HasForeignKey(x => x.BloodRequestId).OnDelete(DeleteBehavior.Restrict);
    }
}

public class Repository<T>(AppDbContext db) : IRepository<T> where T : BaseEntity
{
    public Task<List<T>> ListAsync(Expression<Func<T, bool>>? filter = null) =>
        db.Set<T>().Where(filter ?? (_ => true)).OrderByDescending(x => x.Id).ToListAsync();
    public Task<T?> FindAsync(int id) => db.Set<T>().FirstOrDefaultAsync(x => x.Id == id);
    public void Add(T entity) => db.Set<T>().Add(entity);
    public void Remove(T entity) => db.Set<T>().Remove(entity);
    public Task SaveAsync() => db.SaveChangesAsync();
}

public class FileStorage(string webRoot) : IFileStorage
{
    public async Task<string> SaveAsync(Photo photo)
    {
        var ext = Path.GetExtension(photo.FileName).ToLowerInvariant();
        if (ext is not (".jpg" or ".jpeg" or ".png" or ".webp") || photo.Length > 2 * 1024 * 1024)
            throw new BusinessException("Only jpg, png or webp up to 2 MB.");
        var name = $"{Guid.NewGuid()}{ext}";
        Directory.CreateDirectory(Path.Combine(webRoot, "uploads"));
        await using var target = File.Create(Path.Combine(webRoot, "uploads", name));
        await photo.Content.CopyToAsync(target);
        return $"/uploads/{name}";
    }
    public void Delete(string? path)
    {
        if (path is not null) File.Delete(Path.Combine(webRoot, "uploads", Path.GetFileName(path)));
    }
}
