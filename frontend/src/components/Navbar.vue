<template>
  <nav class="navbar">
    <div class="nav-content">
      <div class="nav-brand" @click="$router.push('/')">
        <span class="brand-icon">🏢</span>
        <span class="brand-name">Booking System</span>
      </div>
      <div class="nav-links">
        <router-link to="/" class="nav-item" active-class="active">
          <span class="icon">🏠</span> หน้าหลัก
        </router-link>
        <router-link to="/my-bookings" class="nav-item" active-class="active">
          <span class="icon">📅</span> ประวัติการจอง
        </router-link>
        <router-link v-if="isAdmin" to="/admin/rooms" class="nav-item" active-class="active">
          <span class="icon">⚙️</span> จัดการห้อง
        </router-link>
         <button @click="logout" class="nav-item btn-logout">
          <span class="icon">🚪</span> ออกจากระบบ
        </button>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();
const isAdmin = ref(false);

onMounted(() => {
  const userStr = localStorage.getItem('user');
  if (userStr) {
    try {
      const user = JSON.parse(userStr);
      isAdmin.value = user.role === 'admin';
    } catch (e) {
      console.error('Error parsing user data', e);
    }
  }
});

const logout = () => {
  localStorage.removeItem('user');
  router.push('/login');
};
</script>

<style scoped>
.navbar {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
  position: sticky;
  top: 0;
  z-index: 1000;
  padding: 0.8rem 0;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.02);
}

.nav-content {
  max-width: 1200px;
  width: 95%;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.nav-brand {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 700;
  font-size: 1.2rem;
  color: #1e293b;
  cursor: pointer;
  transition: opacity 0.2s;
}

.nav-brand:hover {
  opacity: 0.8;
}

.brand-icon {
  font-size: 1.5rem;
}

.nav-links {
  display: flex;
  gap: 1.5rem;
  align-items: center;
}

.nav-item {
  text-decoration: none;
  color: #64748b;
  font-weight: 500;
  font-size: 0.95rem;
  display: flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.5rem 0.8rem;
  border-radius: 8px;
  transition: all 0.2s;
  cursor: pointer;
  border: none;
  background: transparent;
}

.nav-item:hover, .nav-item.active {
  color: #3b82f6;
  background: #eff6ff;
}

.btn-logout {
  color: #ef4444;
}

.btn-logout:hover {
  color: #dc2626;
  background: #fef2f2;
}

@media (max-width: 640px) {
  .brand-name {
    display: none;
  }
  
  .nav-links {
    gap: 0.5rem;
  }
  
  .nav-item span:not(.icon) {
    display: none;
  }
  
  .nav-item {
    font-size: 1.2rem;
    padding: 0.5rem;
  }
}
</style>
