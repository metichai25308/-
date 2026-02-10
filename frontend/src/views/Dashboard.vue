<template>
  <div class="dashboard-container">
    <header class="dashboard-header">
      <h1>ห้องประชุมทั้งหมด</h1>
    </header>

    <div class="room-grid">
      <div v-for="room in rooms" :key="room.id" class="room-card">
        <div class="room-image" :style="{ backgroundImage: `url(${getRoomImage(room.image)})` }">
          <span :class="['status-badge', room.status]">
            {{ room.status === 'available' ? 'ว่าง' : 'ไม่ว่าง' }}
          </span>
        </div>
        <div class="room-content">
          <div class="room-header">
            <h3>{{ room.name }}</h3>
            <span class="capacity">
              👥 {{ room.capacity }} คน
            </span>
          </div>
          
          <p class="description">{{ room.description || 'ไม่มีรายละเอียดเพิ่มเติม' }}</p>
          
          <div class="facilities-container">
            <span v-for="(facility, index) in parseFacilities(room.facilities)" :key="index" class="facility-pill">
              ✨ {{ facility }}
            </span>
            <span v-if="parseFacilities(room.facilities).length === 0" class="no-facilities">
              ไม่มีข้อมูลสิ่งอำนวยความสะดวก
            </span>
          </div>
          
          <button class="btn-book" @click="goToBooking(room.id)">
            จองห้องนี้
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';

const rooms = ref([]);
const router = useRouter();

const fetchRooms = async () => {
  try {
    const response = await fetch('http://localhost:3000/api/rooms');
    const data = await response.json();
    if (response.ok) {
      rooms.value = data;
    } else {
      console.error('Failed to fetch rooms:', data);
      rooms.value = []; // Clear rooms on error
    }
  } catch (error) {
    console.error('Error fetching rooms:', error);
    rooms.value = [];
  }
};

const parseFacilities = (facilities) => {
  if (!facilities) return [];
  if (Array.isArray(facilities)) return facilities;
  try {
    // Check if it looks like a JSON array string
    if (typeof facilities === 'string' && facilities.trim().startsWith('[')) {
       return JSON.parse(facilities);
    }
    // Fallback if it's a comma-separated string
    if (typeof facilities === 'string') {
      return facilities.split(',').map(f => f.trim());
    }
    return [facilities]; 
  } catch (e) {
    console.error('Error parsing facilities:', e);
    return [facilities]; // Return as single item if parse fails
  }
};

const getRoomImage = (image) => {
  if (image && image.trim() !== '') return image;
  return 'https://placehold.co/600x400/e2e8f0/475569?text=No+Image'; // Placeholder
  // return 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80'; // Better placeholder option if needed
};

const goToBooking = (roomId) => {
  router.push(`/booking/${roomId}`);
};

onMounted(() => {
  fetchRooms();
});
</script>

<style scoped>
.dashboard-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 1.5rem;
  width: 100%;
}

.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 3rem;
  flex-wrap: wrap;
  gap: 1rem;
}

.dashboard-header h1 {
  font-size: 2.2rem;
  color: #1e293b;
  margin: 0;
  border-left: 6px solid #3b82f6; /* Blue 500 */
  padding-left: 1.2rem;
  letter-spacing: -0.5px;
}

/* Room Grid */
.room-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(340px, 1fr));
  gap: 2.5rem;
  padding-bottom: 2rem;
}

.room-card {
  background: white;
  border-radius: 20px;
  overflow: hidden;
  border: 1px solid #e2e8f0; /* Slate 200 */
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05); /* Soft shadow */
  display: flex;
  flex-direction: column;
}

.room-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
}

.room-image {
  height: 240px;
  background-size: cover;
  background-position: center;
  position: relative;
  background-color: #f1f5f9; /* Fallback color */
}

.status-badge {
  position: absolute;
  top: 15px;
  right: 15px;
  padding: 0.4rem 1.2rem;
  border-radius: 30px;
  font-size: 0.9rem;
  font-weight: 600;
  color: white;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  backdrop-filter: blur(8px);
  letter-spacing: 0.5px;
}

.status-badge.available {
  background: rgba(16, 185, 129, 0.95); /* Emerald 500 */
}

.status-badge.busy {
  background: rgba(244, 63, 94, 0.95); /* Rose 500 */
}

.room-content {
  padding: 1.8rem;
  display: flex;
  flex-direction: column;
  flex-grow: 1;
}

.room-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 0.8rem;
}

.room-header h3 {
  margin: 0;
  font-size: 1.4rem;
  color: #1e293b; /* Slate 800 */
  font-weight: 700;
  line-height: 1.3;
}

.capacity {
  font-size: 0.9rem;
  color: #64748b; /* Slate 500 */
  display: flex;
  align-items: center;
  gap: 0.4rem;
  white-space: nowrap;
  background: #f1f5f9;
  padding: 0.3rem 0.6rem;
  border-radius: 8px;
  font-weight: 500;
}

.description {
  font-size: 0.95rem;
  color: #475569; /* Slate 600 */
  margin-bottom: 1.5rem;
  line-height: 1.6;
  flex-grow: 1; /* Pushes content apart */
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.facilities-container {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
  margin-bottom: 1.8rem;
}

.facility-pill {
  background: #f1f5f9; /* Slate 100 */
  color: #475569; /* Slate 600 */
  padding: 0.4rem 0.9rem;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 500;
  border: 1px solid #e2e8f0;
}

.no-facilities {
  font-size: 0.9rem;
  color: #94a3b8;
  font-style: italic;
}

.btn-book {
  width: 100%;
  padding: 0.9rem;
  border: none;
  border-radius: 12px;
  background: #3b82f6; /* Blue 500 */
  color: white;
  font-weight: 600;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 4px 6px -1px rgba(59, 130, 246, 0.3);
  margin-top: auto;
}

.btn-book:hover {
  background: #2563eb; /* Blue 600 */
  transform: translateY(-2px);
  box-shadow: 0 10px 15px -3px rgba(59, 130, 246, 0.4);
}
</style>
