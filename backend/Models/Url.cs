namespace UrlShortener.Models;

public class Url
{
    public int Id { get; set; }
    public string ShortCode { get; set; } = string.Empty;
    public string OriginalUrl { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public int? UserId { get; set; }

    public User? User { get; set; }
    public ICollection<UrlClick> Clicks { get; set; } = new List<UrlClick>();
}
