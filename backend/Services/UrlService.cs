using Microsoft.EntityFrameworkCore;
using UrlShortener.Data;
using UrlShortener.DTOs;
using UrlShortener.Models;

namespace UrlShortener.Services;

public class UrlService
{
    private readonly AppDbContext _context;
    private const string ShortCodeChars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

    public UrlService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<UrlResponse> CreateShortUrlAsync(string originalUrl, int? userId)
    {
        var shortCode = await GenerateUniqueShortCodeAsync();

        var url = new Url
        {
            ShortCode = shortCode,
            OriginalUrl = originalUrl,
            UserId = userId
        };

        _context.Urls.Add(url);
        await _context.SaveChangesAsync();

        return new UrlResponse(url.Id, url.ShortCode, url.OriginalUrl, url.CreatedAt, 0);
    }

    public async Task<string?> GetOriginalUrlAsync(string shortCode)
    {
        var url = await _context.Urls.FirstOrDefaultAsync(u => u.ShortCode == shortCode);
        return url?.OriginalUrl;
    }

    public async Task TrackClickAsync(string shortCode, string? referrer, string? userAgent)
    {
        var url = await _context.Urls.FirstOrDefaultAsync(u => u.ShortCode == shortCode);
        if (url == null) return;

        var click = new UrlClick
        {
            UrlId = url.Id,
            Referrer = referrer,
            UserAgent = userAgent
        };

        _context.UrlClicks.Add(click);
        await _context.SaveChangesAsync();
    }

    public async Task<List<UrlResponse>> GetUserUrlsAsync(int userId)
    {
        var urls = await _context.Urls
            .Where(u => u.UserId == userId)
            .Include(u => u.Clicks)
            .OrderByDescending(u => u.CreatedAt)
            .ToListAsync();

        return urls.Select(u => new UrlResponse(
            u.Id,
            u.ShortCode,
            u.OriginalUrl,
            u.CreatedAt,
            u.Clicks.Count
        )).ToList();
    }

    public async Task<UrlAnalytics?> GetUrlAnalyticsAsync(string shortCode, int? userId)
    {
        var url = await _context.Urls
            .Include(u => u.Clicks)
            .FirstOrDefaultAsync(u => u.ShortCode == shortCode);

        if (url == null) return null;

        if (userId.HasValue && url.UserId != userId)
        {
            return null;
        }

        var recentClicks = url.Clicks
            .OrderByDescending(c => c.ClickedAt)
            .Take(50)
            .Select(c => new ClickDetail(c.ClickedAt, c.Referrer, c.UserAgent))
            .ToList();

        return new UrlAnalytics(
            url.ShortCode,
            url.OriginalUrl,
            url.Clicks.Count,
            url.CreatedAt,
            recentClicks
        );
    }

    private async Task<string> GenerateUniqueShortCodeAsync()
    {
        var random = new Random();
        string shortCode;
        bool exists;

        do
        {
            shortCode = new string(Enumerable.Range(0, 6)
                .Select(_ => ShortCodeChars[random.Next(ShortCodeChars.Length)])
                .ToArray());

            exists = await _context.Urls.AnyAsync(u => u.ShortCode == shortCode);
        } while (exists);

        return shortCode;
    }
}
