<template>
  <div class="admin-container glass-panel">
    <div class="header">
      <h2>{{ isEditMode ? 'แก้ไขห้องประชุม' : 'เพิ่มห้องประชุมใหม่' }}</h2>
      <button @click="$router.push('/admin/rooms')" class="btn-cancel">ยกเลิก</button>
    </div>

    <form @submit.prevent="submitForm" class="form-grid">
      <div class="form-group">
        <label>ชื่อห้องประชุม</label>
        <input v-model="form.name" type="text" required placeholder="เช่น Meeting Room A">
      </div>

      <div class="form-group">
        <label>ความจุ (คน)</label>
        <input v-model.number="form.capacity" type="number" required min="1" placeholder="จำนวนคนสูงสุด">
      </div>

      <div class="form-group full-width">
        <label>รูปภาพห้องประชุม</label>
        
        <div class="image-upload-container">
          <!-- Preview Area -->
          <div v-if="form.image" class="image-preview">
            <img :src="form.image" alt="Room Preview">
            <button type="button" @click="removeImage" class="btn-remove-image">❌ ลบรูปภาพ</button>
          </div>

          <!-- Upload Button -->
          <div v-else class="upload-placeholder" @click="triggerFileInput">
            <div class="upload-content">
              <span class="upload-icon">📷</span>
              <span>คลิกเพื่ออัปโหลดรูปภาพ</span>
            </div>
          </div>

          <input 
            type="file" 
            ref="fileInput" 
            accept="image/*" 
            class="hidden-input"
            @change="handleFileUpload"
          >
        </div>
      </div>

      <div class="form-group full-width">
        <label>รายละเอียด</label>
        <textarea v-model="form.description" rows="3" placeholder="รายละเอียดห้องประชุม..."></textarea>
      </div>

      <div class="form-group full-width">
        <label>สิ่งอำนวยความสะดวก (คั่นด้วยจุลภาค)</label>
        <input v-model="form.facilities" type="text" placeholder="Projector, WiFi, Whiteboard">
      </div>

      <div class="form-actions">
        <button type="submit" class="btn-save" :disabled="loading">
          {{ loading ? 'กำลังบันทึก...' : 'บันทึกข้อมูล' }}
        </button>
      </div>
    </form>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const route = useRoute();
const router = useRouter();
const loading = ref(false);
const fileInput = ref(null); // Reference to hidden file input

const form = ref({
  name: '',
  capacity: null,
  image: '',
  description: '',
  facilities: ''
});

const isEditMode = computed(() => !!route.params.id);

const fetchRoom = async (id) => {
  try {
    const res = await fetch(`http://localhost:3000/api/rooms/${id}`);
    const data = await res.json();
    if (res.ok) {
      form.value = {
        name: data.name,
        capacity: data.capacity,
        image: data.image,
        description: data.description,
        facilities: Array.isArray(data.facilities) ? data.facilities.join(', ') : (data.facilities || '')
      };
    }
  } catch (error) {
    console.error(error);
  }
};

// Image Upload Logic
const triggerFileInput = () => {
  fileInput.value.click();
};

const handleFileUpload = async (event) => {
  const file = event.target.files[0];
  if (!file) return;

  const formData = new FormData();
  formData.append('image', file);

  try {
    const res = await fetch('http://localhost:3000/api/upload', {
      method: 'POST',
      body: formData
    });
    const data = await res.json();
    if (res.ok) {
      form.value.image = data.url; // Update form with new image URL
    } else {
      alert('Upload failed: ' + data.message);
    }
  } catch (error) {
    console.error('Upload error:', error);
    alert('Upload error');
  }
};

const removeImage = () => {
  form.value.image = '';
  if (fileInput.value) fileInput.value.value = ''; // Reset input
};

const submitForm = async () => {
  loading.value = true;
  try {
    const payload = {
      ...form.value,
      facilities: form.value.facilities.split(',').map(f => f.trim()).filter(f => f)
    };

    const url = isEditMode.value 
      ? `http://localhost:3000/api/rooms/${route.params.id}`
      : 'http://localhost:3000/api/rooms';
      
    const method = isEditMode.value ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (res.ok) {
      alert('บันทึกข้อมูลสำเร็จ');
      router.push('/admin/rooms');
    } else {
      const err = await res.json();
      alert(`บันทึกไม่สำเร็จ: ${err.message}`);
    }
  } catch (error) {
    console.error(error);
    alert('เกิดข้อผิดพลาดในการเชื่อมต่อ');
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  if (isEditMode.value) {
    fetchRoom(route.params.id);
  }
});
</script>

<style scoped>
/* ... existing styles ... */
.admin-container {
  max-width: 800px;
  margin: 2rem auto;
  padding: 2.5rem;
  background: white;
  border-radius: 20px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.05);
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  border-bottom: 1px solid #f1f2f6;
  padding-bottom: 1rem;
}

.header h2 {
  margin: 0;
  color: #2f3542;
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
}

.full-width {
  grid-column: span 2;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

label {
  font-weight: 500;
  color: #475569;
}

input, textarea {
  padding: 0.8rem;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  font-size: 1rem;
  outline: none;
  transition: all 0.2s;
  font-family: 'Kanit', sans-serif;
}

input:focus, textarea:focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.hint {
  font-size: 0.8rem;
  color: #94a3b8;
}

.form-actions {
  grid-column: span 2;
  margin-top: 1rem;
  display: flex;
  justify-content: flex-end;
}

.btn-save {
  background: #3b82f6;
  color: white;
  border: none;
  padding: 0.8rem 2rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}

.btn-save:hover {
  background: #2563eb;
}

.btn-save:disabled {
  background: #94a3b8;
  cursor: not-allowed;
}

.btn-cancel {
  background: transparent;
  border: 1px solid #cbd5e1;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  cursor: pointer;
  color: #64748b;
}

.btn-cancel:hover {
  background: #f8fafc;
  color: #0f172a;
}

/* Image Upload Styles */
.image-upload-container {
  border: 2px dashed #e2e8f0;
  border-radius: 12px;
  padding: 1.5rem;
  text-align: center;
  transition: all 0.2s;
  background: #f8fafc;
}

.image-upload-container:hover {
  border-color: #3b82f6;
  background: #eff6ff;
}

.upload-placeholder {
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  color: #64748b;
}

.upload-icon {
  font-size: 2rem;
  margin-bottom: 0.5rem;
}

.hidden-input {
  display: none;
}

.image-preview {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}

.image-preview img {
  max-width: 100%;
  max-height: 300px;
  border-radius: 8px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.btn-remove-image {
  background: #fee2e2;
  color: #ef4444;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 500;
  transition: background 0.2s;
}

.btn-remove-image:hover {
  background: #fecaca;
}
</style>
