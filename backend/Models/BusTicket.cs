namespace Backend.Models
{
    public class BusTicket
    {
        public string Id { get; set; } = string.Empty;
        public string RouteId { get; set; } = string.Empty;
        public string From { get; set; } = string.Empty;
        public string To { get; set; } = string.Empty;
        public string Operator { get; set; } = string.Empty;
        public string BusType { get; set; } = string.Empty;
        public string Departure { get; set; } = string.Empty;
        public string UserId { get; set; } = string.Empty;
        public string UserEmail { get; set; } = string.Empty;
        public string Date { get; set; } = string.Empty;
        public int Seats { get; set; }
        public decimal Total { get; set; }
        public string Status { get; set; } = "pending"; // "pending", "confirmed"
    }
}
