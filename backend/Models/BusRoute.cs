namespace Backend.Models
{
    public class BusRoute
    {
        public string Id { get; set; } = string.Empty;
        public string From { get; set; } = string.Empty; // Điểm đi
        public string To { get; set; } = string.Empty;   // Điểm đến (trùng với Location của tour)
        public string TourId { get; set; } = string.Empty; // Tour liên kết
        public string TourTitle { get; set; } = string.Empty;
        public string Operator { get; set; } = string.Empty; // Hãng xe
        public string BusType { get; set; } = string.Empty;  // "Giường nằm", "Limousine", "Ghế ngồi"
        public string Departure { get; set; } = string.Empty; // Giờ khởi hành, vd "07:00"
        public string Duration { get; set; } = string.Empty;  // Thời gian di chuyển, vd "4 giờ"
        public decimal Price { get; set; }
        public int SeatsAvailable { get; set; }
        public string Image { get; set; } = string.Empty;
    }
}
