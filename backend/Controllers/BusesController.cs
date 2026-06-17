using Microsoft.AspNetCore.Mvc;
using Backend.Services;
using System.Linq;

namespace Backend.Controllers
{
    [ApiController]
    [Route("api/buses")]
    public class BusesController : ControllerBase
    {
        private readonly DataStoreService _dataStore;

        public BusesController(DataStoreService dataStore)
        {
            _dataStore = dataStore;
        }

        [HttpGet]
        public IActionResult GetAll([FromQuery] string? destination, [FromQuery] string? tourId)
        {
            var routes = _dataStore.BusRoutes.AsQueryable();

            if (!string.IsNullOrEmpty(tourId))
            {
                routes = routes.Where(r => r.TourId == tourId);
            }

            if (!string.IsNullOrEmpty(destination))
            {
                var destLower = destination.ToLower();
                routes = routes.Where(r =>
                    r.To.ToLower().Contains(destLower) ||
                    r.From.ToLower().Contains(destLower) ||
                    r.TourTitle.ToLower().Contains(destLower));
            }

            return Ok(routes.ToList());
        }

        [HttpGet("{id}")]
        public IActionResult GetById(string id)
        {
            var route = _dataStore.BusRoutes.FirstOrDefault(r => r.Id == id);
            if (route == null)
            {
                return NotFound(new { message = "Không tìm thấy tuyến xe này" });
            }
            return Ok(route);
        }
    }
}
