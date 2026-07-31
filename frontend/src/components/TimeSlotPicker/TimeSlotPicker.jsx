import styles from "./TimeSlotPicker.module.css";

function TimeSlotPicker({ slots, selectedSlot, onSelectSlot }) {
  if (slots.length === 0) {
    return <p className={styles.empty}>No available slots for this date.</p>;
  }

  return (
    <div className={styles.grid}>
      {slots.map((slot) => {
        const isSelected =
          selectedSlot?.startTime === slot.startTime &&
          selectedSlot?.endTime === slot.endTime;

        return (
          <button
            key={slot.startTime}
            onClick={() => onSelectSlot(slot)}
            className={`${styles.slot} ${isSelected ? styles.selected : ""}`}
          >
            {slot.startTime.slice(0, 5)}
          </button>
        );
      })}
    </div>
  );
}

export default TimeSlotPicker;
