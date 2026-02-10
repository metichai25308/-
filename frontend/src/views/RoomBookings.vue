<template>
  <div class="booking-container glass-panel">
    <div class="header">
      <button @click="$router.push('/')" class="btn-back">
        <span class="icon">⬅️</span> กลับหน้าหลัก
      </button>
      <h2 v-if="room">{{ room.name }}</h2>
    </div>

    <div class="content-grid new-layout">
      <!-- Left: Room Info & Calendar -->
      <div class="left-panel">
        <div class="room-details" v-if="room">
          <img :src="getRoomImage(room.image)" alt="Room Image" class="room-img">
          <p class="desc">{{ room.description || 'ไม่มีรายละเอียดเพิ่มเติม' }}</p>
          <div class="facilities">
            <span v-for="(f, i) in parseFacilities(room.facilities)" :key="i" class="tag">✨ {{ f }}</span>
          </div>
        </div>

        <div class="calendar-section">
          <h3>📅 เลือกวันที่</h3>
          <div class="calendar-header">
            <button @click="changeMonth(-1)" :disabled="isPrevMonthDisabled" class="btn-month">◀</button>
            <span class="month-year">{{ currentMonthName }} {{ currentYear }}</span>
            <button @click="changeMonth(1)" class="btn-month">▶</button>
          </div>
          <div class="calendar-grid">
            <div class="day-name" v-for="day in dayNames" :key="day">{{ day }}</div>
            <div 
              v-for="(day, index) in calendarDays" 
              :key="index"
              class="day-cell"
              :class="{ 
                'empty': !day, 
                'today': isToday(day),
                'selected': isSelectedDate(day),
                'past': isPastDate(day)
              }"
              @click="selectDate(day)"
            >
              {{ day }}
            </div>
          </div>
        </div>
      </div>

      <!-- Right: Time Selection & Form -->
      <div class="right-panel">
        <form @submit.prevent="submitBooking" class="booking-form-modern">
          <div class="form-group topic-group">
            <label>หัวข้อการประชุม</label>
            <input v-model="form.topic" type="text" required placeholder="เช่น ประชุมวางแผนงานประจำปี">
          </div>

          <div class="time-section" v-if="form.date">
            <h3>🕒 เลือกเวลา (วันที่ {{ formatDate(form.date) }})</h3>
            <div class="time-grid">
              <button 
                v-for="slot in generatedTimeSlots" 
                :key="slot.start"
                type="button"
                class="btn-time"
                :class="{ 
                  'selected': isTimeSelected(slot.start),
                  'busy': isSlotBusy(slot.start, slot.end)
                }"
                :disabled="isSlotBusy(slot.start, slot.end)"
                @click="selectTimeSlot(slot)"
              >
                {{ slot.label }}
              </button>
            </div>
          </div>
          <div v-else class="select-date-prompt">
            <p>👈 กรุณาเลือกวันที่จากปฏิทินก่อน</p>
          </div>

          <button type="submit" class="btn-submit" :disabled="loading || !isValidForm">
            {{ loading ? 'กำลังบันทึก...' : '✅ ยืนยันการจอง' }}
          </button>
        </form>

        <!-- Schedule List (Compact) -->
        <div class="schedule-section-compact" v-if="form.date">
          <h4>การจองอื่นๆ ในวันนี้</h4>
          <div class="schedule-list-mini">
             <div v-if="dailyBookings.length === 0" class="no-bookings-mini">
              วันนี้ยังไม่มีการจอง
            </div>
            <div v-for="booking in sortedBookings" :key="booking.id" class="booking-item-mini">
              <span class="time-mini">{{ formatTime(booking.startTime) }} - {{ formatTime(booking.endTime) }}</span>
              <span class="topic-mini">{{ booking.topic }} (User {{ booking.userId }})</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const route = useRoute();
const router = useRouter();
const roomId = route.params.id;

const room = ref(null);
const bookings = ref([]);
const dailyBookings = ref([]); 
const loading = ref(false);

const form = ref({
  topic: '',
  date: '',
  startTime: '',
  endTime: ''
});

// Calendar State
const today = new Date();
const currentMonth = ref(today.getMonth());
const currentYear = ref(today.getFullYear());
const dayNames = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'];

// User ID Logic
const getUser = () => {
  const userStr = localStorage.getItem('user');
  if (userStr) {
    try { return JSON.parse(userStr); } catch (e) { return null; }
  }
  return null;
};
const user = getUser();
const currentUserId = user ? user.id : null;

// Calendar Logic
const monthNames = [
  'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
  'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
];

const currentMonthName = computed(() => monthNames[currentMonth.value]);

const isPrevMonthDisabled = computed(() => {
  return currentYear.value === today.getFullYear() && currentMonth.value === today.getMonth();
});

const calendarDays = computed(() => {
  const days = [];
  const firstDay = new Date(currentYear.value, currentMonth.value, 1).getDay();
  const daysInMonth = new Date(currentYear.value, currentMonth.value + 1, 0).getDate();

  // Add empty slots for days before the first day of the month
  for (let i = 0; i < firstDay; i++) {
    days.push(null);
  }
  
  // Add actual days
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(i);
  }
  return days;
});

const changeMonth = (step) => {
  let newMonth = currentMonth.value + step;
  let newYear = currentYear.value;

  if (newMonth > 11) {
    newMonth = 0;
    newYear++;
  } else if (newMonth < 0) {
    newMonth = 11;
    newYear--;
  }

  currentMonth.value = newMonth;
  currentYear.value = newYear;
};

const isToday = (day) => {
  if (!day) return false;
  return day === today.getDate() && 
         currentMonth.value === today.getMonth() && 
         currentYear.value === today.getFullYear();
};

const isSelectedDate = (day) => {
  if (!form.value.date || !day) return false;
  const [y, m, d] = form.value.date.split('-').map(Number);
  return d === day && m === (currentMonth.value + 1) && y === currentYear.value;
};

const isPastDate = (day) => {
  if (!day) return false;
  const date = new Date(currentYear.value, currentMonth.value, day);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return date < now;
};

const selectDate = (day) => {
  if (!day || isPastDate(day)) return;
  // Format YYYY-MM-DD
  const m = String(currentMonth.value + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  form.value.date = `${currentYear.value}-${m}-${d}`;
};

// Time Logic
const generatedTimeSlots = [
  { start: '08:00', end: '09:00', label: '08:00 - 09:00' },
  { start: '09:00', end: '10:00', label: '09:00 - 10:00' },
  { start: '10:00', end: '11:00', label: '10:00 - 11:00' },
  { start: '11:00', end: '12:00', label: '11:00 - 12:00' },
  { start: '12:00', end: '13:00', label: '12:00 - 13:00' },
  { start: '13:00', end: '14:00', label: '13:00 - 14:00' },
  { start: '14:00', end: '15:00', label: '14:00 - 15:00' },
  { start: '15:00', end: '16:00', label: '15:00 - 16:00' },
  { start: '16:00', end: '17:00', label: '16:00 - 17:00' },
  { start: '17:00', end: '18:00', label: '17:00 - 18:00' }
];

const isSlotBusy = (startStr, endStr) => {
  if (!form.value.date || dailyBookings.value.length === 0) return false;
  
  const slotStart = new Date(`${form.value.date}T${startStr}:00`);
  const slotEnd = new Date(`${form.value.date}T${endStr}:00`);
  
  return dailyBookings.value.some(booking => {
    const bookingStart = new Date(booking.startTime);
    const bookingEnd = new Date(booking.endTime);
    
    // Overlap Check: (StartA < EndB) and (EndA > StartB)
    return slotStart < bookingEnd && slotEnd > bookingStart;
  });
};

const selectTimeSlot = (slot) => {
  if (isSlotBusy(slot.start, slot.end)) return;
  
  // Toggle selection or select new
  if (form.value.startTime === slot.start && form.value.endTime === slot.end) {
    form.value.startTime = '';
    form.value.endTime = '';
  } else {
    form.value.startTime = slot.start;
    form.value.endTime = slot.end;
  }
};

const isTimeSelected = (start) => {
  return form.value.startTime === start;
};

// Data Fetching
const fetchRoomDetails = async () => {
  try {
    const res = await fetch(`http://localhost:3000/api/rooms/${roomId}`);
    room.value = await res.json();
  } catch (error) { console.error(error); }
};

const fetchDailyBookings = async () => {
  if (!form.value.date) return;
  try {
      const res = await fetch(`http://localhost:3000/api/bookings?roomId=${roomId}&date=${form.value.date}`);
      dailyBookings.value = await res.json();
  } catch (error) { console.error(error); }
};

watch(() => form.value.date, () => {
    form.value.startTime = ''; 
    form.value.endTime = '';
    fetchDailyBookings();
});

const sortedBookings = computed(() => {
  return dailyBookings.value.sort((a, b) => new Date(a.startTime) - new Date(b.startTime));
});

const isValidForm = computed(() => {
  return form.value.topic && form.value.date && form.value.startTime && form.value.endTime;
});

const submitBooking = async () => {
  if (!currentUserId) {
    alert('กรุณาเข้าสู่ระบบก่อนทำการจอง');
    router.push('/login');
    return;
  }

  loading.value = true;
  try {
    const startDateTime = `${form.value.date}T${form.value.startTime}:00`;
    const endDateTime = `${form.value.date}T${form.value.endTime}:00`;

    const res = await fetch('http://localhost:3000/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        roomId: parseInt(roomId),
        userId: currentUserId,
        topic: form.value.topic,
        startTime: new Date(startDateTime).toISOString(),
        endTime: new Date(endDateTime).toISOString()
      })
    });
    
    const data = await res.json();
    if (res.ok) {
      alert('✅ จองห้องสำเร็จเรียบร้อย!');
      form.value = { topic: '', date: '', startTime: '', endTime: '' };
      router.push('/'); // Go back home on success usually better UX
    } else {
      alert(`❌ จองไม่สำเร็จ: ${data.message || 'เวลาซ้ำกับผู้อื่น'}`);
      fetchDailyBookings(); 
    }
  } catch (error) {
    console.error(error);
    alert('เกิดข้อผิดพลาดในการเชื่อมต่อ');
  } finally {
    loading.value = false;
  }
};

// Utilities
const parseFacilities = (facilities) => {
  if (!facilities) return [];
  if (Array.isArray(facilities)) return facilities;
  try {
    if (typeof facilities === 'string' && facilities.trim().startsWith('[')) return JSON.parse(facilities);
    if (typeof facilities === 'string') return facilities.split(',').map(f => f.trim());
    return [facilities]; 
  } catch (e) { return [facilities]; }
};

const getRoomImage = (image) => {
  if (image && image.trim() !== '') return image;
  return 'https://placehold.co/600x400/e2e8f0/475569?text=No+Image';
};

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' });
};

const formatTime = (isoString) => {
  return new Date(isoString).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });
};

onMounted(() => {
  fetchRoomDetails();
});
</script>

<style scoped>
.booking-container {
  max-width: 1200px;
  width: 95%;
  margin: 2rem auto;
  padding: 0;
}

.glass-panel {
  background: white;
  border-radius: 20px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.05);
  overflow: hidden;
}

.header {
  background: white;
  padding: 1.5rem 2rem;
  border-bottom: 1px solid #f1f2f6;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header h2 {
  margin: 0;
  color: #2f3542;
  font-size: 1.5rem;
}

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
}

.btn-back:hover {
  background: #f1f2f6;
}

/* New Layout Grid */
.new-layout {
  display: grid;
  grid-template-columns: 1fr 1fr;
  min-height: 600px;
}

/* Left Panel */
.left-panel {
  padding: 2.5rem;
  border-right: 1px solid #f1f2f6;
  background: #fdfdfd;
}

.room-img {
  width: 100%;
  height: 200px;
  object-fit: cover;
  border-radius: 12px;
  margin-bottom: 1rem;
}

.desc {
  color: #57606f;
  margin-bottom: 0.5rem;
}

.tag {
  background: #f1f2f6;
  padding: 0.3rem 0.6rem;
  border-radius: 6px;
  font-size: 0.8rem;
  margin-right: 0.4rem;
  display: inline-block;
  margin-bottom: 0.4rem;
}

/* Calendar Styles */
.calendar-section {
  margin-top: 2rem;
}

.calendar-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.month-year {
  font-size: 1.1rem;
  font-weight: bold;
  color: #2f3542;
}

.btn-month {
  background: white;
  border: 1px solid #dfe4ea;
  padding: 0.4rem 0.8rem;
  border-radius: 8px;
  cursor: pointer;
}

.calendar-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 8px;
  text-align: center;
}

.day-name {
  font-weight: bold;
  color: #a4b0be;
  font-size: 0.9rem;
  margin-bottom: 0.5rem;
}

.day-cell {
  padding: 0.8rem 0;
  border-radius: 8px;
  cursor: pointer;
  font-size: 0.95rem;
  color: #2f3542;
  transition: all 0.2s;
}

.day-cell:hover:not(.empty):not(.past) {
  background: #f1f2f6;
}

.day-cell.today {
  border: 1px solid #3b82f6;
  color: #3b82f6;
  font-weight: bold;
}

.day-cell.selected {
  background: #3b82f6 !important;
  color: white !important;
  font-weight: bold;
}

.day-cell.empty {
  cursor: default;
}

.day-cell.past {
  color: #ced6e0;
  cursor: not-allowed;
}

/* Right Panel */
.right-panel {
  padding: 2.5rem;
  display: flex;
  flex-direction: column;
}

.booking-form-modern {
  flex-grow: 1;
}

.topic-group input {
  width: 100%;
  padding: 1rem;
  font-size: 1.1rem;
  border: 2px solid #dfe4ea;
  border-radius: 12px;
  outline: none;
  transition: border-color 0.2s;
}

.topic-group input:focus {
  border-color: #3b82f6;
}

.time-section h3 {
  margin-top: 2rem;
  margin-bottom: 1rem;
  font-size: 1.1rem;
  color: #2f3542;
}

.time-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 1rem;
}

.btn-time {
  padding: 1rem;
  background: white;
  border: 2px solid #e2e8f0; /* Default border */
  border-radius: 12px;
  cursor: pointer;
  font-size: 0.95rem;
  color: #475569;
  transition: all 0.2s;
  font-weight: 500;
}

.btn-time:hover:not(:disabled) {
  border-color: #3b82f6;
  color: #3b82f6;
  background: #eff6ff;
}

.btn-time.selected {
  background: #3b82f6;
  border-color: #3b82f6;
  color: white;
  box-shadow: 0 4px 6px rgba(59, 130, 246, 0.3);
}

.btn-time.busy {
  background: #f1f5f9;
  border-color: #f1f5f9;
  color: #cbd5e1;
  cursor: not-allowed;
  text-decoration: line-through;
}

.select-date-prompt {
  margin-top: 2rem;
  text-align: center;
  color: #94a3b8;
  font-size: 1.1rem;
  padding: 3rem;
  border: 2px dashed #e2e8f0;
  border-radius: 12px;
}

.btn-submit {
  width: 100%;
  margin-top: 2rem;
  padding: 1.2rem;
  background: #10b981; /* Emerald 500 */
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 1.1rem;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-submit:hover:not(:disabled) {
  background: #059669;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
}

.btn-submit:disabled {
  background: #cbd5e1;
  cursor: not-allowed;
}

/* Compact Schedule */
.schedule-section-compact {
  margin-top: 2rem;
  border-top: 1px solid #f1f2f6;
  padding-top: 1.5rem;
}

.booking-item-mini {
  display: flex;
  justify-content: space-between;
  padding: 0.8rem;
  border-bottom: 1px solid #f8fafc;
  font-size: 0.9rem;
}

.time-mini {
  font-weight: bold;
  color: #3b82f6;
}

.topic-mini {
  color: #64748b;
}

.no-bookings-mini {
  text-align: center;
  color: #94a3b8;
  font-style: italic;
  padding: 1rem;
}

@media (max-width: 900px) {
  .new-layout {
    grid-template-columns: 1fr;
  }
  .left-panel {
    border-right: none;
    border-bottom: 1px solid #f1f2f6;
  }
}
</style>
