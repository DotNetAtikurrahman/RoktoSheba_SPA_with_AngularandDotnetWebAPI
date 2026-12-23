using Microsoft.AspNetCore.Mvc;
using RoktoSheba.Application;
using RoktoSheba.Domain;
namespace RoktoSheba.API.Controllers;

internal static class FormFileExtensions
{
    public static Photo? ToPhoto(this IFormFile? f) => f is null ? null : new(f.OpenReadStream(), f.FileName, f.Length);
}

[ApiController, Route("api/donors")]
public class DonorsController(DonorService service) : ControllerBase
{
    [HttpGet] public async Task<IActionResult> List(BloodGroup? group, string? district) => Ok(await service.ListAsync(group, district));
    [HttpGet("{id:int}")] public async Task<IActionResult> Get(int id) => Ok(await service.GetAsync(id));
    [HttpPost] public async Task<IActionResult> Create([FromForm] DonorInput input, IFormFile? photo)
    {
        var x = await service.CreateAsync(input, photo.ToPhoto());
        return CreatedAtAction(nameof(Get), new { id = x.Id }, x);
    }
    [HttpPut("{id:int}")] public async Task<IActionResult> Update(int id, [FromForm] DonorInput input, IFormFile? photo) => Ok(await service.UpdateAsync(id, input, photo.ToPhoto()));
    [HttpDelete("{id:int}")] public async Task<IActionResult> Delete(int id) { await service.DeleteAsync(id); return NoContent(); }
}

[ApiController, Route("api/blood-requests")]
public class BloodRequestsController(RequestService service) : ControllerBase
{
    [HttpGet] public async Task<IActionResult> List() => Ok(await service.ListAsync());
    [HttpGet("{id:int}")] public async Task<IActionResult> Get(int id) => Ok(await service.GetAsync(id));
    [HttpGet("{id:int}/matches")] public async Task<IActionResult> Matches(int id) => Ok(await service.MatchesAsync(id));
    [HttpPost] public async Task<IActionResult> Create([FromForm] RequestInput input, IFormFile? photo)
    {
        var x = await service.CreateAsync(input, photo.ToPhoto());
        return CreatedAtAction(nameof(Get), new { id = x.Id }, x);
    }
    [HttpPut("{id:int}")] public async Task<IActionResult> Update(int id, [FromForm] RequestInput input, IFormFile? photo) => Ok(await service.UpdateAsync(id, input, photo.ToPhoto()));
    [HttpDelete("{id:int}")] public async Task<IActionResult> Delete(int id) { await service.DeleteAsync(id); return NoContent(); }
}

[ApiController, Route("api/donations")]
public class DonationsController(DonationService service) : ControllerBase
{
    [HttpGet] public async Task<IActionResult> List() => Ok(await service.ListAsync());
    [HttpGet("{id:int}")] public async Task<IActionResult> Get(int id) => Ok(await service.GetAsync(id));
    [HttpPost] public async Task<IActionResult> Create([FromForm] DonationInput input, IFormFile? photo)
    {
        var x = await service.CreateAsync(input, photo.ToPhoto());
        return CreatedAtAction(nameof(Get), new { id = x.Id }, x);
    }
    [HttpPut("{id:int}")] public async Task<IActionResult> Update(int id, [FromForm] DonationInput input, IFormFile? photo) => Ok(await service.UpdateAsync(id, input, photo.ToPhoto()));
    [HttpDelete("{id:int}")] public async Task<IActionResult> Delete(int id) { await service.DeleteAsync(id); return NoContent(); }
}
