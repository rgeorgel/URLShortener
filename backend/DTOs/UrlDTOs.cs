namespace UrlShortener.DTOs;

public record CreateUrlRequest(string OriginalUrl);

public record UrlResponse(int Id, string ShortCode, string OriginalUrl, DateTime CreatedAt, int ClickCount);

public record UrlAnalytics(
    string ShortCode,
    string OriginalUrl,
    int TotalClicks,
    DateTime CreatedAt,
    List<ClickDetail> RecentClicks
);

public record ClickDetail(DateTime ClickedAt, string? Referrer, string? UserAgent);
