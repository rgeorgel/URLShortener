using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using UrlShortener.DTOs;
using UrlShortener.Services;

namespace UrlShortener.Controllers;

[ApiController]
[Route("api/[controller]")]
public class UrlController : ControllerBase
{
    private readonly UrlService _urlService;

    public UrlController(UrlService urlService)
    {
        _urlService = urlService;
    }

    [HttpPost]
    public async Task<IActionResult> CreateShortUrl([FromBody] CreateUrlRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.OriginalUrl))
        {
            return BadRequest(new { message = "URL is required" });
        }

        if (!Uri.TryCreate(request.OriginalUrl, UriKind.Absolute, out _))
        {
            return BadRequest(new { message = "Invalid URL format" });
        }

        int? userId = null;
        if (User.Identity?.IsAuthenticated == true)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (int.TryParse(userIdClaim, out var parsedUserId))
            {
                userId = parsedUserId;
            }
        }

        var result = await _urlService.CreateShortUrlAsync(request.OriginalUrl, userId);
        return Ok(result);
    }

    [Authorize]
    [HttpGet("my-urls")]
    public async Task<IActionResult> GetMyUrls()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (!int.TryParse(userIdClaim, out var userId))
        {
            return Unauthorized();
        }

        var urls = await _urlService.GetUserUrlsAsync(userId);
        return Ok(urls);
    }

    [HttpGet("{shortCode}/analytics")]
    public async Task<IActionResult> GetAnalytics(string shortCode)
    {
        int? userId = null;
        if (User.Identity?.IsAuthenticated == true)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (int.TryParse(userIdClaim, out var parsedUserId))
            {
                userId = parsedUserId;
            }
        }

        var analytics = await _urlService.GetUrlAnalyticsAsync(shortCode, userId);

        if (analytics == null)
        {
            return NotFound(new { message = "URL not found or access denied" });
        }

        return Ok(analytics);
    }
}
