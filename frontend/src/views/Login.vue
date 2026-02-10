<template>
  <div class="glass-container">
    <h2>เข้าสู่ระบบ</h2>
    <form @submit.prevent="handleLogin">
      <div class="input-group">
        <label for="username">ชื่อผู้ใช้</label>
        <input type="text" id="username" v-model="username" required placeholder="กรอกชื่อผู้ใช้ของคุณ">
      </div>
      <div class="input-group">
        <label for="password">รหัสผ่าน</label>
        <input type="password" id="password" v-model="password" required placeholder="กรอกรหัสผ่านของคุณ">
      </div>
      <button type="submit" class="btn-primary">เข้าสู่ระบบ</button>
    </form>
    <p class="switch-auth">
      ยังไม่มีบัญชีใช่ไหม? <router-link to="/register">สมัครสมาชิกที่นี่</router-link>
    </p>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';

const username = ref('');
const password = ref('');
const router = useRouter();

const handleLogin = async () => {
  try {
    const response = await fetch('http://localhost:3000/api/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username: username.value, password: password.value }),
    });

    const data = await response.json();

    if (response.ok) {
      // Save user to localStorage
      localStorage.setItem('user', JSON.stringify(data.user));
      alert('เข้าสู่ระบบสำเร็จ!');
      router.push('/');
    } else {
      alert(data.message || 'เข้าสู่ระบบล้มเหลว');
    }
  } catch (error) {
    console.error('Error:', error);
    alert('เกิดข้อผิดพลาด โปรดลองใหม่อีกครั้ง');
  }
};
</script>

<style scoped>
.glass-container {
  background: white;
  border-radius: 20px;
  padding: 2.5rem;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.05);
  width: 100%;
  max-width: 400px;
  text-align: center;
  color: #2f3542;
  margin: 2rem auto; /* Center horizontally */
}

h2 {
  margin-bottom: 2rem;
  font-size: 1.8rem;
  color: #2c3e50;
  font-weight: 600;
}

.input-group {
  margin-bottom: 1.5rem;
  text-align: left;
}

label {
  display: block;
  margin-bottom: 0.5rem;
  font-size: 0.95rem;
  color: #57606f;
  font-weight: 500;
}

input {
  width: 100%;
  padding: 0.8rem 1rem;
  border: 1px solid #dfe4ea;
  border-radius: 8px;
  background: #f1f2f6;
  color: #2f3542;
  outline: none;
  font-size: 1rem;
  transition: all 0.2s;
}

input::placeholder {
  color: #a4b0be;
}

input:focus {
  background: white;
  border-color: #3742fa;
  box-shadow: 0 0 0 3px rgba(55, 66, 250, 0.1);
}

.btn-primary {
  width: 100%;
  padding: 0.8rem;
  border: none;
  border-radius: 8px;
  background: linear-gradient(135deg, #3742fa 0%, #5352ed 100%);
  color: white;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  margin-top: 1rem;
  box-shadow: 0 4px 6px rgba(55, 66, 250, 0.2);
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 12px rgba(55, 66, 250, 0.3);
}

.switch-auth {
  margin-top: 1.5rem;
  font-size: 0.9rem;
  color: #747d8c;
}

.switch-auth a {
  color: #3742fa;
  text-decoration: none;
  font-weight: 600;
}

.switch-auth a:hover {
  text-decoration: underline;
}
</style>
