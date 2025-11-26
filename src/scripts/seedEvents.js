import { db } from "../firebase";
import { collection, addDoc, GeoPoint, Timestamp } from "firebase/firestore";

async function seedEvents() {
  const eventsCol = collection(db, "events");

  const genres = ["Pop", "Rock", "Jazz", "Techno", "Classical"];
  const types = ["Music", "Sports", "Conference", "Festival", "Party"];

  try {
    for (let i = 1; i <= 10; i++) {
      const event = {
        name: `Event Number ${i}`,
        address: `${100 + i} Street, Dublin`,
        attendees: Math.floor(Math.random() * 1000) + 50,
        coord: new GeoPoint(53.35 + Math.random() * 0.02, -6.26 + Math.random() * 0.02),
        date: Timestamp.fromDate(new Date(2025, 9, 20 + i, 20, 0)),
        genre: genres[Math.floor(Math.random() * genres.length)].toLowerCase(),
        type: types[Math.floor(Math.random() * types.length)],
        organiser: "Event2Nite",
        description: `This is a sample event description for Event Number ${i}.`,
      };

      await addDoc(eventsCol, event);
      console.log(`Added ${event.name}`);
    }

    console.log("🎉 Done! 10 events added successfully.");
  } catch (error) {
    console.error("Error adding events:", error);
  }
}

seedEvents();
export {};