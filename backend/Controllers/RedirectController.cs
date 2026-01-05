using Microsoft.AspNetCore.Mvc;
using UrlShortener.Services;

namespace UrlShortener.Controllers;

[ApiController]
public class RedirectController : ControllerBase
{
    private readonly UrlService _urlService;

    public RedirectController(UrlService urlService)
    {
        _urlService = urlService;
    }

    [HttpGet("/{shortCode}")]
    public async Task<IActionResult> RedirectToUrl(string shortCode)
    {
        var originalUrl = await _urlService.GetOriginalUrlAsync(shortCode);

        if (originalUrl == null)
        {
            return NotFound();
        }

        var referrer = Request.Headers["Referer"].ToString();
        var userAgent = Request.Headers["User-Agent"].ToString();

        await _urlService.TrackClickAsync(shortCode, referrer, userAgent);

        return Redirect(originalUrl);
    }
}
