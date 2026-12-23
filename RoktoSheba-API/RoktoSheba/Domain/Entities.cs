namespace RoktoSheba.Domain;

public enum BloodGroup { APositive, ANegative, BPositive, BNegative, ABPositive, ABNegative, OPositive, ONegative }
public enum RequestStatus { Open, Fulfilled, Cancelled }

public abstract class BaseEntity
{
    public int Id { get; set; }
    public string? PhotoPath { get; set; }
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
}

public class Donor : BaseEntity
{
    public Guid PublicId { get; set; } = Guid.NewGuid();
    public string FullName { get; set; } = "";
    public string Phone { get; set; } = "";
    public string District { get; set; } = "";
    public char Gender { get; set; }
    public BloodGroup BloodGroup { get; set; }
    public DateOnly DateOfBirth { get; set; }
    public decimal WeightKg { get; set; }
    public float? HeightCm { get; set; }
    public double? Latitude { get; set; }
    public double? Longitude { get; set; }
    public bool IsAvailable { get; set; }
    public DateOnly? LastDonationDate { get; set; }
}

public class BloodRequest : BaseEntity
{
    public string PatientName { get; set; } = "";
    public string Hospital { get; set; } = "";
    public string District { get; set; } = "";
    public string ContactPhone { get; set; } = "";
    public BloodGroup BloodGroup { get; set; }
    public byte BagsNeeded { get; set; }
    public DateOnly NeededDate { get; set; }
    public TimeOnly NeededTime { get; set; }
    public bool IsUrgent { get; set; }
    public RequestStatus Status { get; set; }
}

public class Donation : BaseEntity
{
    public int DonorId { get; set; }
    public int BloodRequestId { get; set; }
    public DateOnly DonatedOn { get; set; }
    public short VolumeMl { get; set; }
    public long ReceiptNumber { get; set; }
    public string? Notes { get; set; }
}
