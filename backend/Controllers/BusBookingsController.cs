using Microsoft.AspNetCore.Mvc;
using Backend.Services;
using Backend.Models;
using System;
using System.Linq;

namespace Backend.Controllers
{
    [ApiController]
    [Route("api/bus-bookings")]
    public class BusBookingsController : ControllerBase
    {
        private readonly DataStoreService _dataStore;

        public BusBookingsController(DataStoreService dataStore)
        {
            _dataStore = dataStore;
        }

        [HttpGet]
        public IActionResult GetAll()
        {
            return Ok(_dataStore.BusTickets);
        }

        [HttpGet("user/{email}")]
        public IActionResult GetByUser(string email)
        {
            var tickets = _dataStore.BusTickets
                .Where(t => t.UserEmail.ToLower() == email.ToLower())
                .ToList();
            return Ok(tickets);
        }

        [HttpPost]
        public IActionResult Create([FromBody] BusBookingRequest request)
        {
            var route = _dataStore.BusRoutes.FirstOrDefault(r => r.Id == request.RouteId);
            if (route == null)
            {
                return BadRequest(new { message = "Tuyến xe không hợp lệ" });
            }

            if (request.Seats < 1)
            {
                return BadRequest(new { message = "Số ghế không hợp lệ" });
            }

            if (request.Seats > route.SeatsAvailable)
            {
                return BadRequest(new { message = "Không đủ ghế trống cho tuyến này" });
            }

            var ticket = new BusTicket
            {
                Id = "BUST-" + Guid.NewGuid().ToString().Substring(0, 8).ToUpper(),
                RouteId = route.Id,
                From = route.From,
                To = route.To,
                Operator = route.Operator,
                BusType = route.BusType,
                Departure = route.Departure,
                UserId = request.UserId,
                UserEmail = request.UserEmail,
                Date = request.Date,
                Seats = request.Seats,
                Total = route.Price * request.Seats,
                Status = "pending"
            };

            route.SeatsAvailable -= request.Seats;
            _dataStore.BusTickets.Insert(0, ticket);

            return Ok(ticket);
        }

        [HttpDelete("{id}")]
        public IActionResult Delete(string id)
        {
            var ticket = _dataStore.BusTickets.FirstOrDefault(t => t.Id == id);
            if (ticket == null)
            {
                return NotFound(new { message = "Không tìm thấy vé xe này" });
            }

            var route = _dataStore.BusRoutes.FirstOrDefault(r => r.Id == ticket.RouteId);
            if (route != null)
            {
                route.SeatsAvailable += ticket.Seats;
            }

            _dataStore.BusTickets.Remove(ticket);
            return Ok(new { message = "Đã hủy vé xe khách thành công" });
        }
    }

    public class BusBookingRequest
    {
        public string RouteId { get; set; } = string.Empty;
        public string UserId { get; set; } = string.Empty;
        public string UserEmail { get; set; } = string.Empty;
        public string Date { get; set; } = string.Empty;
        public int Seats { get; set; } = 1;
    }
}
