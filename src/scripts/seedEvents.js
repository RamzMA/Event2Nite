import { db } from "../firebase.js";
import { collection, addDoc, Timestamp } from "firebase/firestore";

async function seedEvents() {
  const eventsCol = collection(db, "events");

  const genres = ["Pop", "Rap", "Music", "Conference"];
  const locations = [
    "Madison Square Garden, New York, USA",
    "The O2 Arena, London, UK",
    "Accor Arena, Paris, France",
    "Mercedes-Benz Arena, Berlin, Germany",
    "Sydney Opera House, Sydney, Australia",
    "Crypto.com Arena, Los Angeles, USA",
    "Rogers Arena, Vancouver, Canada",
    "Palau Sant Jordi, Barcelona, Spain",
    "Ziggo Dome, Amsterdam, Netherlands",
    "Tokyo Dome, Tokyo, Japan"
  ];

  const imageUrls = [
    "https://images.unsplash.com/photo-1507874457470-272b3c8d8ee2",
    "https://images.unsplash.com/photo-1518972559570-8a3f5f1c2b36",
    "https://images.unsplash.com/photo-1489515217757-5fd1be406fef",
    "https://images.unsplash.com/photo-1506157786151-b8491531f063",
    "https://images.unsplash.com/photo-1519682337058-a94d519337bc",
    "https://images.unsplash.com/photo-1486427944299-d1955d23e34d",
    "https://images.unsplash.com/photo-1529634806980-cd3e46dfe244",
    "https://images.unsplash.com/photo-1515169067865-5387ec356754",
    "https://images.unsplash.com/photo-1504805572947-34fad45aed93",
    "https://images.unsplash.com/photo-1483412033650-1015ddeb83d3"
  ];

  const managerId = "IDZcdSvJYmQY3L1EC5hKvCEFkc93";
  const managerEmail = "regularuser@test.test";

  try {
    for (let i = 1; i <= 100; i++) {
      const genre = genres[Math.floor(Math.random() * genres.length)];
      const address = locations[Math.floor(Math.random() * locations.length)];
      const imageUrl = imageUrls[Math.floor(Math.random() * imageUrls.length)];
      const date = new Date(
        2025 + Math.floor(Math.random() * 3), 
        Math.floor(Math.random() * 12),     
        Math.floor(Math.random() * 28) + 1, 
        18 + (Math.floor(Math.random() * 4))
      );

      const event = {
        name: `Event ${i} (${genre})`,
        description: `A fantastic ${genre.toLowerCase()} event with great atmosphere and performances.`,
        genre,
        date: Timestamp.fromDate(date),
        address,
        capacity: Math.floor(Math.random() * 9000) + 200,
        imageUrl,

        // MANAGER DETAILS
        managerId,
        managerEmail,
        permitted: true,
        attendees: 0,

        // TIMESTAMPS
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      };

      await addDoc(eventsCol, event);
      console.log(`🔥 Added ${event.name}`);
    }

    console.log("Done! 100 events added successfully!");
  } catch (error) {
    console.error("❌ Error adding events:", error);
  }
}

seedEvents();
export {};
