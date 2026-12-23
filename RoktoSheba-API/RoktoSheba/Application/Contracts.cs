using System.ComponentModel.DataAnnotations;
using System.Linq.Expressions;
using RoktoSheba.Domain;
namespace RoktoSheba.Application;

public interface IRepository<T> where T : BaseEntity
{
    Task<List<T>> ListAsync(Expression<Func<T, bool>>? filter = null);
    Task<T?> FindAsync(int id);
    void Add(T entity);
    void Remove(T entity);
    Task SaveAsync();
}
public record Photo(Stream Content, string FileName, long Length);
public interface IFileStorage
{
    Task<string> SaveAsync(Photo photo);
    void Delete(string? path);
}
public class BusinessException(string message) : Exception(message);
public class NotFoundException(string message) : Exception(message);

public class DonorInput
{
    [Required, StringLength(100)] public string FullName { get; set; } = "";
    [Required, RegularExpression(@"^01[3-9]\d{8}$")] public string Phone { get; set; } = "";
    [Required, StringLength(50)] public string District { get; set; } = "";
    [AllowedValues('M', 'F')] public char Gender { get; set; }
    [EnumDataType(typeof(BloodGroup))] public BloodGroup BloodGroup { get; set; }
    public DateOnly DateOfBirth { get; set; }
    [Range(30, 200)] public decimal WeightKg { get; set; }
    public float? HeightCm { get; set; }
    public double? Latitude { get; set; }
    public double? Longitude { get; set; }
    public bool IsAvailable { get; set; } = true;
    public DateOnly? LastDonationDate { get; set; }
}
public class RequestInput
{
    [Required, StringLength(100)] public string PatientName { get; set; } = "";
    [Required, StringLength(150)] public string Hospital { get; set; } = "";
    [Required, StringLength(50)] public string District { get; set; } = "";
    [Required, RegularExpression(@"^01[3-9]\d{8}$")] public string ContactPhone { get; set; } = "";
    [EnumDataType(typeof(BloodGroup))] public BloodGroup BloodGroup { get; set; }
    [Range(1, 20)] public byte BagsNeeded { get; set; }
    public DateOnly NeededDate { get; set; }
    public TimeOnly NeededTime { get; set; }
    public bool IsUrgent { get; set; }
    public bool IsCancelled { get; set; }
}
public class DonationInput
{
    public int DonorId { get; set; }
    public int BloodRequestId { get; set; }
    public DateOnly DonatedOn { get; set; }
    [Range(200, 500)] public short VolumeMl { get; set; }
    public long ReceiptNumber { get; set; }
    [StringLength(500)] public string? Notes { get; set; }
}
public record DonorView(Donor Donor, DateOnly? LastDonatedOn, bool IsEligible);
