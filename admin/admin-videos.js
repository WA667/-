const API_BASE = window.location.origin + '/api';
const token = localStorage.getItem('adminToken');
const adminInfo = JSON.parse(localStorage.getItem('adminInfo') || '{}');
let currentPage = 1;

if (!token) window.location.href = 'login.html';
document.getElementById('adminName').textContent = adminInfo.name || '管理员';

function logout() {
  localStorage.removeItem('adminToken');
  localStorage.removeItem('adminInfo');
  window.location.href = 'login.html';
}

function showToast(msg, duration = 2000) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.remove('opacity-0');
  toast.classList.add('opacity-100');
  setTimeout(() => { toast.classList.remove('opacity-100'); toast.classList.add('opacity-0'); }, duration);
}

async function fetchWithAuth(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json', ...options.headers }
  });
  if (res.status === 401) { logout(); return null; }
  return res.json();
}

async function loadVideos(page = 1) {
  currentPage = page;
  const category = document.getElementById('filterCategory').value;
  const status = document.getElementById('filterStatus').value;
  
  let url = `${API_BASE}/admin/videos?page=${page}&limit=12`;
  if (category) url += `&category=${encodeURIComponent(category)}`;
  if (status) url += `&is_published=${status}`;

  const data = await fetchWithAuth(url);
  if (!data || data.code !== 200) return;

  const container = document.getElementById('videoList');
  const videos = data.data.videos;

  if (videos.length === 0) {
    container.innerHTML = '<div class="col-span-full text-center py-8 text-gray-400">暂无视频</div>';
  } else {
    container.innerHTML = videos.map(v => `
      <div class="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow">
        <div class="relative aspect-video bg-gray-200">
          ${v.cover_image ? 
            `<img src="${v.cover_image}" class="w-full h-full object-cover" alt="${v.title}">` :
            `<div class="w-full h-full flex items-center justify-center"><i class="fa fa-video-camera text-4xl text-gray-400"></i></div>`
          }
          ${v.duration ? `<span class="absolute bottom-2 right-2 bg-black bg-opacity-75 text-white text-xs px-2 py-1 rounded">${formatDuration(v.duration)}</span>` : ''}
        </div>
        <div class="p-4">
          <div class="flex items-center justify-between mb-2">
            <span class="text-xs px-2 py-1 bg-gray-100 rounded">${v.category || '未分类'}</span>
            <span class="text-xs px-2 py-1 rounded ${v.is_published ? 'bg-green-100 text-green-600' : 'bg-yellow-100 text-yellow-600'}">
              ${v.is_published ? '已发布' : '草稿'}
            </span>
          </div>
          <h3 class="font-semibold text-gray-800 mb-2 line-clamp-2">${v.title}</h3>
          <p class="text-sm text-gray-600 mb-3 line-clamp-2">${v.description || '暂无描述'}</p>
          <div class="flex items-center justify-between text-xs text-gray-500 mb-3">
            <span><i class="fa fa-eye mr-1"></i>${v.view_count || 0}</span>
            <span><i class="fa fa-heart mr-1"></i>${v.like_count || 0}</span>
          </div>
          <div class="flex space-x-2">
            <button onclick="editVideo(${v.id})" class="flex-1 px-3 py-1 text-sm bg-primary text-white rounded hover:bg-accent">
              <i class="fa fa-edit mr-1"></i>编辑
            </button>
            <button onclick="togglePublish(${v.id}, ${v.is_published})" class="px-3 py-1 text-sm border rounded hover:bg-gray-50">
              <i class="fa fa-${v.is_published ? 'eye-slash' : 'eye'} mr-1"></i>${v.is_published ? '下架' : '发布'}
            </button>
            <button onclick="deleteVideo(${v.id})" class="px-3 py-1 text-sm text-red-500 border border-red-500 rounded hover:bg-red-50">
              <i class="fa fa-trash"></i>
            </button>
          </div>
        </div>
      </div>
    `).join('');
  }

  // 分页
  const { pagination } = data.data;
  const totalPages = Math.ceil(pagination.total / pagination.limit);
  let paginationHtml = '';
  for (let i = 1; i <= totalPages; i++) {
    paginationHtml += `<button onclick="loadVideos(${i})" class="px-3 py-1 mx-1 rounded ${i === page ? 'bg-primary text-white' : 'bg-white hover:bg-gray-100'}">${i}</button>`;
  }
  document.getElementById('pagination').innerHTML = paginationHtml;
}

function formatDuration(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function openModal(video = null) {
  document.getElementById('videoModal').classList.add('active');
  document.getElementById('videoForm').reset();
  document.getElementById('videoId').value = '';
  document.getElementById('modalTitle').textContent = '发布视频';

  if (video) {
    document.getElementById('modalTitle').textContent = '编辑视频';
    document.getElementById('videoId').value = video.id;
    document.getElementById('title').value = video.title || '';
    document.getElementById('category').value = video.category || '';
    document.getElementById('author').value = video.author || '';
    document.getElementById('video_url').value = video.video_url || '';
    document.getElementById('cover_image').value = video.cover_image || '';
    document.getElementById('duration').value = video.duration || '';
    document.getElementById('description').value = video.description || '';
    document.getElementById('is_published').checked = video.is_published;
  }
}

function closeModal() {
  document.getElementById('videoModal').classList.remove('active');
}

async function editVideo(id) {
  const data = await fetchWithAuth(`${API_BASE}/admin/videos/${id}`);
  if (data && data.code === 200) {
    openModal(data.data);
  }
}

async function togglePublish(id, currentStatus) {
  const data = await fetchWithAuth(`${API_BASE}/admin/videos/${id}/publish`, {
    method: 'PUT',
    body: JSON.stringify({ is_published: !currentStatus })
  });
  if (data && data.code === 200) {
    showToast(data.message);
    loadVideos(currentPage);
  }
}

async function deleteVideo(id) {
  if (!confirm('确定要删除这个视频吗？')) return;
  const data = await fetchWithAuth(`${API_BASE}/admin/videos/${id}`, { method: 'DELETE' });
  if (data && data.code === 200) {
    showToast('删除成功');
    loadVideos(currentPage);
  }
}

async function handleVideoUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  showToast('正在上传视频，请稍候...');

  const formData = new FormData();
  formData.append('video', file);

  try {
    const res = await fetch(`${API_BASE}/admin/videos/upload`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` },
      body: formData
    });
    const data = await res.json();

    if (data && data.code === 200) {
      document.getElementById('video_url').value = data.data.video_url;
      showToast('视频上传成功');
    } else {
      showToast(data?.message || '视频上传失败');
    }
  } catch (error) {
    console.error('上传失败:', error);
    showToast('上传失败，请重试');
  }

  event.target.value = '';
}

document.getElementById('videoForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = document.getElementById('videoId').value;
  const payload = {
    title: document.getElementById('title').value,
    category: document.getElementById('category').value,
    author: document.getElementById('author').value,
    video_url: document.getElementById('video_url').value,
    cover_image: document.getElementById('cover_image').value,
    duration: parseInt(document.getElementById('duration').value) || 0,
    description: document.getElementById('description').value,
    is_published: document.getElementById('is_published').checked ? 1 : 0
  };

  const url = id ? `${API_BASE}/admin/videos/${id}` : `${API_BASE}/admin/videos`;
  const method = id ? 'PUT' : 'POST';

  const data = await fetchWithAuth(url, { method, body: JSON.stringify(payload) });
  if (data && data.code === 200) {
    showToast(id ? '更新成功' : '创建成功');
    closeModal();
    loadVideos(currentPage);
  } else {
    showToast(data?.message || '操作失败');
  }
});

loadVideos();
