<template>
  <div class="my-bookings-container glass-panel">
    <div class="header">
      <button @click="$router.push('/')" class="btn-back">
        <span class="icon">❮</span> กลับหน้าหลัก
      </button>
      <h2>ประวัติการจองของฉัน</h2>
    </div>

    <div class="booking-content-area">
      <div v-if="loading" class="loading">
        <div class="spinner"></div> กำลังโหลดข้อมูล...
      </div>
      
      <div v-else-if="bookings.length === 0" class="no-data">
        <div class="empty-state">
          <span class="empty-icon">📅</span>
          <p>คุณยังไม่มีรายการจองห้องประชุม</p>
          <button @click="$router.push('/')" class="btn-action">จองห้องประชุมเลย</button>
        </div>
      </div>

      <div v-else class="bookings-list">
        <div v-for="booking in sortedBookings" :key="booking.id" class="booking-card">
          
          <div class="booking-info-left">
            <div class="info-row-top">
              <span class="topic-text">{{ booking.topic }}</span>
              <span class="status-pill" :class="booking.status">
                {{ getStatusText(booking.status) }}
              </span>
            </div>
            
            <div class="info-row-room">
              <span class="icon">📍</span> {{ booking.roomName }}
            </div>

            <div class="info-row-datetime">
              <span class="dt-item">
                <span class="icon">📅</span> {{ formatDate(booking.startTime) }}
              </span>
              <span class="separator">|</span>
              <span class="dt-item">
                <span class="icon">⏰</span> {{ formatTime(booking.startTime) }} - {{ formatTime(booking.endTime) }}
              </span>
            </div>
          </div>

          <div class="booking-action-right">
            <button 
              v-if="canCancel(booking)" 
              @click="cancelBooking(booking.id)" 
              class="btn-cancel-outline"
            >
              ยกเลิกการจอง
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';

const bookings = ref([]);
const loading = ref(true);

const getUser = () => {
  const userStr = localStorage.getItem('user');
  if (userStr) {
    try { return JSON.parse(userStr); } catch (e) { return null; }
  }
  return null;
};
const user = getUser();
const currentUserId = user ? user.id : null;

const fetchMyBookings = async () => {
  if (!currentUserId) {
    loading.value = false;
    return;
  }
  try {
    const res = await fetch(`http://localhost:3000/api/bookings?userId=${currentUserId}`);
    bookings.value = await res.json();
  } catch (error) {
    console.error(error);
  } finally {
    loading.value = false;
  }
};

const cancelBooking = async (id) => {
  if (!confirm('ยืนยันที่จะยกเลิกการจองนี้?')) return;

  try {
    const res = await fetch(`http://localhost:3000/api/bookings/${id}`, {
      method: 'DELETE'
    });
    if (res.ok) {
      alert('ยกเลิกรายการเรียบร้อย');
      fetchMyBookings();
    } else {
      const data = await res.json();
      alert(data.message || 'ยกเลิกไม่สำเร็จ');
    }
  } catch (error) {
    alert('เกิดข้อผิดพลาด');
  }
};

const canCancel = (booking) => {
  return booking.status !== 'cancelled' && new Date(booking.startTime) > new Date();
};

const sortedBookings = computed(() => {
  return bookings.value.sort((a, b) => new Date(b.startTime) - new Date(a.startTime));
});

const formatDate = (dateStr) => {
  return new Date(dateStr).toLocaleDateString('th-TH', { 
    year: 'numeric', month: 'short', day: 'numeric' 
  });
};

const formatTime = (dateStr) => {
  return new Date(dateStr).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });
};

const getStatusText = (status) => {
  const map = {
    'approved': 'อนุมัติแล้ว',
    'pending': 'รออนุมัติ',
    'cancelled': 'ยกเลิกแล้ว'
  };
  return map[status] || status;
};

onMounted(() => {
  fetchMyBookings();
});
</script>

<style scoped>
.my-bookings-container {
  max-width: 1000px;
  width: 95%;
  margin: 3rem auto;
  padding: 0; /* Remove horizontal padding as it's handled inside */
  font-family: 'Kanit', sans-serif;
}

.glass-panel {
  background: white;
  border-radius: 20px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.05); /* Same shadow as other pages */
  overflow: hidden;
  border: 1px solid #f1f5f9;
}

.header {
  background: white;
  padding: 1.5rem 2rem;
  border-bottom: 1px solid #f1f2f6;
  display: flex;
  justify-content: space-between; /* Use flex-between like RoomBookings */
  align-items: center;
  margin-bottom: 0; /* Remove bottom margin inside panel */
}

.header h2 {
  margin: 0;
  color: #2f3542;
  font-size: 1.5rem;
  font-weight: 700;
}

.booking-content-area {
  padding: 2.5rem; /* Consistent padding */
  background: #fdfdfd; /* Slight background for content */
  min-height: 400px;
}

/* Back Button matching RoomBookings */
.btn-back {
  background: white;
  border: 1px solid #dfe4ea;
  color: #57606f;
  padding: 0.6rem 1.2rem;
  border-radius: 50px;
  cursor: pointer;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9rem;
  transition: all 0.2s;
}

.btn-back:hover {
  background: #f1f2f6;
  color: #2f3542;
}


/* Loading & Empty States */
.loading, .no-data {
  text-align: center;
  padding: 3rem;
  color: #64748b;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  border: 2px dashed #e2e8f0;
  padding: 3rem;
  border-radius: 16px;
  background: white;
}

.empty-icon {
  font-size: 3rem;
  opacity: 0.5;
}

.btn-action {
  background: #3b82f6;
  color: white;
  border: none;
  padding: 0.8rem 1.5rem;
  border-radius: 10px;
  cursor: pointer;
  font-weight: 500;
  margin-top: 1rem;
}

/* Bookings List */
.bookings-list {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.booking-card {
  background: white;
  border-radius: 16px;
  padding: 1.5rem 2rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03);
  border: 1px solid #e2e8f0;
  
  display: flex;
  justify-content: space-between;
  align-items: center;
  transition: transform 0.2s, box-shadow 0.2s;
}

.booking-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.05);
  border-color: #cbd5e1;
}

/* Left Content Group */
.booking-info-left {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.info-row-top {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.topic-text {
  font-size: 1.25rem;
  color: #1e293b;
  font-weight: 700;
}

.status-pill {
  font-size: 0.8rem;
  padding: 0.2rem 0.6rem;
  border-radius: 50px;
  font-weight: 600;
}

.status-pill.approved { background: #dcfce7; color: #166534; }
.status-pill.pending { background: #fef9c3; color: #854d0e; }
.status-pill.cancelled { background: #f1f5f9; color: #64748b; }

.info-row-room {
  font-size: 1rem;
  color: #475569;
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-weight: 500;
}

.info-row-datetime {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.95rem;
  color: #64748b;
  margin-top: 0.2rem;
}

.dt-item {
  display: flex;
  align-items: center;
  gap: 0.4rem;
}

.separator { color: #cbd5e1; margin: 0 0.5rem; }
.icon { font-size: 1.1rem; }

/* Right Content Group: Button */
.booking-action-right {
  display: flex;
  align-items: center; 
}

.btn-cancel-outline {
  background: white;
  border: 1px solid #ef4444;
  color: #ef4444;
  padding: 0.6rem 1.5rem;
  border-radius: 50px; /* Use pill shape for button too for consistency */
  cursor: pointer;
  font-weight: 500;
  font-size: 0.9rem;
  transition: all 0.2s;
}

.btn-cancel-outline:hover {
  background: #fef2f2;
  border-color: #dc2626;
  color: #dc2626;
}

@media (max-width: 640px) {
  .header {
    flex-direction: column-reverse; /* Button on top, Title below?? No, stick to consistent pattern */
    align-items: flex-start; 
    gap: 1rem; /* Space it out on mobile */
  }

  .booking-card {
    flex-direction: column;
    align-items: flex-start;
    gap: 1.5rem;
  }
  
  .booking-action-right {
    width: 100%;
    justify-content: flex-end;
  }
  
  .btn-cancel-outline {
    width: 100%;
    text-align: center;
  }
  
  .info-row-datetime {
    flex-wrap: wrap;
  }
  
  .separator { display: none; }
  .dt-item { width: 100%; }
}
</style>
