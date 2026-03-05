package tn.demo.venue.repos;

import org.springframework.data.jpa.repository.JpaRepository;
import tn.demo.venue.entities.Room;

public interface RoomRepository extends JpaRepository<Room, Long> { }
