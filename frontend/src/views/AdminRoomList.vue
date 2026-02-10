<template>
  <div class="admin-container glass-panel">
    <div class="admin-header">
      <h2>จัดการห้องประชุม</h2>
      <button @click="$router.push('/admin/rooms/add')" class="btn-add">
        + เพิ่มห้องใหม่
      </button>
    </div>

    <div class="table-responsive">
      <table class="room-table">
        <thead>
          <tr>
            <th>รูปภาพ</th>
            <th>ชื่อห้อง</th>
            <th>ความจุ</th>
            <th>สถานะ</th>
            <th>จัดการ</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="room in rooms" :key="room.id">
            <td>
              <img :src="getRoomImage(room.image)" class="room-thumb" alt="Room">
            </td>
            <td>{{ room.name }}</td>
            <td>{{ room.capacity }} คน</td>
            <td>
              <span :class="['status-badge', room.status]">
                {{ room.status === 'available' ? 'ว่าง' : 'ไม่ว่าง' }}
              </span>
            </td>
            <td class="actions">
              <button @click="editRoom(room.id)" class="btn-edit">✏️ แก้ไข</button>
              <button @click="deleteRoom(room.id)" class="btn-delete">🗑️ ลบ</button>
            </td>
          </tr>
        </tbody>
      </table>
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
    const response = await fetch('http://localhost:3000/api/rooms'); // Use existing endpoint
    const data = await response.json();
    if (response.ok) {
      rooms.value = data;
    }
  } catch (error) {
    console.error('Error fetching rooms:', error);
  }
};

const getRoomImage = (image) => {
  if (image && image.trim() !== '') return image;
  return 'https://placehold.co/100x60/e2e8f0/475569?text=No+Img';
};

const editRoom = (id) => {
  router.push(`/admin/rooms/edit/${id}`);
};

const deleteRoom = async (id) => {
  if (!confirm('คุณต้องการลบห้องนี้ใช่หรือไม่? การจองทั้งหมดในห้องนี้จะถูกส่งผลกระทบ')) return;
  
  try {
    const res = await fetch(`http://localhost:3000/api/rooms/${id}`, {
      method: 'DELETE'
    });
    if (res.ok) {
      alert('ลบห้องเรียบร้อย');
      fetchRooms();
    } else {
      alert('ไม่สามารถลบได้');
    }
  } catch (error) {
    console.error(error);
    alert('เกิดข้อผิดพลาด');
  }
};

onMounted(() => {
  fetchRooms();
});
</script>

<style scoped>
.admin-container {
  max-width: 1000px;
  margin: 2rem auto;
  padding: 2rem;
  background: white;
  border-radius: 20px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.05);
}

.admin-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.admin-header h2 {
  margin: 0;
  color: #2f3542;
}

.btn-add {
  background: #10b981;
  color: white;
  border: none;
  padding: 0.8rem 1.5rem;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  transition: background 0.2s;
}

.btn-add:hover {
  background: #059669;
}

.table-responsive {
  overflow-x: auto;
}

.room-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 600px;
}

.room-table th, .room-table td {
  padding: 1rem;
  text-align: left;
  border-bottom: 1px solid #f1f2f6;
}

.room-table th {
  background: #f8fafc;
  color: #64748b;
  font-weight: 600;
}

.room-thumb {
  width: 80px;
  height: 50px;
  object-fit: cover;
  border-radius: 6px;
}

/* Status Badges similar to Dashboard */
.status-badge {
  padding: 0.3rem 0.8rem;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 500;
}

.status-badge.available {
  background: #dcfce7;
  color: #166534;
}

.status-badge.busy {
  background: #ffe4e6;
  color: #be123c;
}

.actions {
  display: flex;
  gap: 0.5rem;
}

.btn-edit, .btn-delete {
  border: 1px solid #e2e8f0;
  background: white;
  padding: 0.4rem 0.8rem;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.9rem;
  transition: all 0.2s;
}

.btn-edit:hover {
  background: #eff6ff;
  border-color: #3b82f6;
  color: #3b82f6;
}

.btn-delete:hover {
  background: #fef2f2;
  border-color: #ef4444;
  color: #ef4444;
}
</style>
