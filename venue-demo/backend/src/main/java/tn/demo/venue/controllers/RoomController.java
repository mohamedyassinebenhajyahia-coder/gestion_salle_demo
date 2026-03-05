package tn.demo.venue.controllers;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import tn.demo.venue.entities.Room;
import tn.demo.venue.repos.RoomRepository;

import java.util.List;

@RestController
@RequestMapping("/api/v1/rooms")
public class RoomController {

    private final RoomRepository roomRepo;

    public RoomController(RoomRepository roomRepo) {
        this.roomRepo = roomRepo;
    }

    @GetMapping
    public List<Room> list() {
        return roomRepo.findAll();
    }

    @GetMapping("/{id}")
    public Room get(@PathVariable Long id) {
        return roomRepo.findById(id).orElseThrow();
    }

    @PostMapping
    public Room create(@Valid @RequestBody Room room) {
        room.setActive(true);
        return roomRepo.save(room);
    }

    @PutMapping("/{id}")
    public Room update(@PathVariable Long id, @Valid @RequestBody Room req) {
        Room r = roomRepo.findById(id).orElseThrow();
        r.setName(req.getName());
        r.setAddress(req.getAddress());
        r.setCapacity(req.getCapacity());
        r.setBasePrice(req.getBasePrice());
        r.setDepositDefault(req.getDepositDefault());
        r.setActive(req.getActive());
        return roomRepo.save(r);
    }
}
