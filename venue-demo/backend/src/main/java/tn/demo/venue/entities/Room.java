package tn.demo.venue.entities;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

@Entity
@Table(name="rooms")
@JsonIgnoreProperties({"hibernateLazyInitializer","handler"})
public class Room {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Column(nullable = false)
    private String name;

    private String address;

    @NotNull
    @Column(nullable = false)
    private Integer capacity = 0;

    @NotNull
    @Column(nullable = false)
    private Long basePrice = 0L; // TND

    @NotNull
    @Column(nullable = false)
    private Long depositDefault = 0L; // TND

    @NotNull
    @Column(nullable = false)
    private Boolean active = true;

    public Room() {}

    public Room(String name, String address, Integer capacity, Long basePrice, Long depositDefault) {
        this.name = name;
        this.address = address;
        this.capacity = capacity;
        this.basePrice = basePrice;
        this.depositDefault = depositDefault;
        this.active = true;
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }
    public Integer getCapacity() { return capacity; }
    public void setCapacity(Integer capacity) { this.capacity = capacity; }
    public Long getBasePrice() { return basePrice; }
    public void setBasePrice(Long basePrice) { this.basePrice = basePrice; }
    public Long getDepositDefault() { return depositDefault; }
    public void setDepositDefault(Long depositDefault) { this.depositDefault = depositDefault; }
    public Boolean getActive() { return active; }
    public void setActive(Boolean active) { this.active = active; }
}
