// 初始化数据
initData();

// 状态管理
let state = {
    currentView: 'home', // home, detail, add
    currentDisease: null,
    searchQuery: '',
    showSearch: false
};

// 获取数据
function getData() {
    return JSON.parse(localStorage.getItem('diseaseData') || '[]');
}

function getFavorites() {
    return JSON.parse(localStorage.getItem('favorites') || '[]');
}

function saveFavorites(favorites) {
    localStorage.setItem('favorites', JSON.stringify(favorites));
}

function addToRecent(id) {
    let recent = JSON.parse(localStorage.getItem('recentView') || '[]');
    recent = recent.filter(r => r !== id);
    recent.unshift(id);
    if (recent.length > 5) recent = recent.slice(0, 5);
    localStorage.setItem('recentView', JSON.stringify(recent));
}

function getRecent() {
    return JSON.parse(localStorage.getItem('recentView') || '[]');
}

// 保存备注
function saveNote(id, note) {
    const data = getData();
    const index = data.findIndex(d => d.id === id);
    if (index !== -1) {
        data[index].notes = note;
        localStorage.setItem('diseaseData', JSON.stringify(data));
    }
}

// 渲染首页
function renderHome() {
    const data = getData();
    const favorites = getFavorites();
    const recent = getRecent();
    const recentData = recent.map(id => data.find(d => d.id === id)).filter(Boolean);
    
    const searchResults = state.searchQuery 
        ? data.filter(d => 
            d.name.includes(state.searchQuery) || 
            d.category.includes(state.searchQuery) ||
            d.layerTop.content.includes(state.searchQuery)
          )
        : [];

    const app = document.getElementById('app');
    app.innerHTML = `
        <!-- 顶部导航 -->
        <header class="bg-white shadow-sm sticky top-0 z-10">
            <div class="max-w-4xl mx-auto px-4 py-4">
                <div class="flex items-center justify-between">
                    <h1 class="text-xl font-bold text-gray-800">📚 慢病用药知识库</h1>
                    <button onclick="toggleSearch()" class="p-2 hover:bg-gray-100 rounded-lg">
                        ${state.showSearch ? '✕' : '🔍'}
                    </button>
                </div>
                
                ${state.showSearch ? `
                    <div class="mt-3 fade-in">
                        <input type="text" 
                               id="searchInput"
                               placeholder="搜索病名、药物..." 
                               class="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                               value="${state.searchQuery}"
                               oninput="handleSearch(this.value)">
                    </div>
                ` : ''}
            </div>
        </header>

        <main class="max-w-4xl mx-auto px-4 py-6">
            <!-- 搜索结果 -->
            ${state.searchQuery && searchResults.length > 0 ? `
                <section class="mb-6 fade-in">
                    <h2 class="text-lg font-semibold text-gray-700 mb-3">🔍 搜索结果 (${searchResults.length})</h2>
                    <div class="grid gap-3">
                        ${searchResults.map(disease => renderDiseaseCard(disease, favorites)).join('')}
                    </div>
                </section>
            ` : ''}
            
            ${state.searchQuery && searchResults.length === 0 ? `
                <div class="text-center py-12 text-gray-500">
                    <p class="text-4xl mb-3">🔍</p>
                    <p>没有找到"${state.searchQuery}"相关内容</p>
                </div>
            ` : ''}

            <!-- 最近查看 -->
            ${!state.searchQuery && recentData.length > 0 ? `
                <section class="mb-6">
                    <h2 class="text-lg font-semibold text-gray-700 mb-3">⏰ 最近查看</h2>
                    <div class="grid gap-3 md:grid-cols-2">
                        ${recentData.map(disease => renderDiseaseCard(disease, favorites)).join('')}
                    </div>
                </section>
            ` : ''}

            <!-- 收藏夹 -->
            ${!state.searchQuery && favorites.length > 0 ? `
                <section class="mb-6">
                    <h2 class="text-lg font-semibold text-gray-700 mb-3">⭐ 我的收藏</h2>
                    <div class="grid gap-3 md:grid-cols-2">
                        ${favorites.map(id => {
                            const disease = data.find(d => d.id === id);
                            return disease ? renderDiseaseCard(disease, favorites) : '';
                        }).join('')}
                    </div>
                </section>
            ` : ''}

            <!-- 全部病种 -->
            ${!state.searchQuery ? `
                <section class="mb-6">
                    <h2 class="text-lg font-semibold text-gray-700 mb-3">📋 全部病种</h2>
                    <div class="grid gap-3 md:grid-cols-2">
                        ${data.map(disease => renderDiseaseCard(disease, favorites)).join('')}
                    </div>
                </section>
            ` : ''}

            <!-- 添加按钮 -->
            <button onclick="showAddForm()" 
                    class="fixed bottom-6 right-6 w-14 h-14 bg-blue-500 text-white rounded-full shadow-lg hover:bg-blue-600 flex items-center justify-center text-2xl">
                +
            </button>
        </main>
    `;

    if (state.showSearch) {
        document.getElementById('searchInput')?.focus();
    }
}

// 渲染病种卡片
function renderDiseaseCard(disease, favorites) {
    const isFavorite = favorites.includes(disease.id);
    return `
        <div class="bg-white rounded-xl shadow-sm p-4 hover:shadow-md transition-shadow cursor-pointer fade-in"
             onclick="showDetail('${disease.id}')">
            <div class="flex items-start justify-between">
                <div class="flex-1">
                    <div class="flex items-center gap-2 mb-2">
                        <span class="text-2xl">${disease.icon}</span>
                        <h3 class="font-semibold text-gray-800">${disease.name}</h3>
                    </div>
                    <span class="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full">${disease.category}</span>
                </div>
                <button onclick="event.stopPropagation(); toggleFavorite('${disease.id}')"
                        class="text-xl ${isFavorite ? 'text-yellow-500' : 'text-gray-300'}">
                    ⭐
                </button>
            </div>
        </div>
    `;
}

// 渲染详情页
function renderDetail(id) {
    const data = getData();
    const disease = data.find(d => d.id === id);
    if (!disease) return;

    addToRecent(id);
    const favorites = getFavorites();
    const isFavorite = favorites.includes(id);

    const app = document.getElementById('app');
    app.innerHTML = `
        <!-- 顶部导航 -->
        <header class="bg-white shadow-sm sticky top-0 z-10">
            <div class="max-w-4xl mx-auto px-4 py-4">
                <div class="flex items-center justify-between">
                    <button onclick="goHome()" class="p-2 -ml-2 hover:bg-gray-100 rounded-lg">
                        ← 返回
                    </button>
                    <h1 class="text-lg font-bold text-gray-800">${disease.icon} ${disease.name}</h1>
                    <button onclick="toggleFavorite('${disease.id}')"
                            class="text-xl ${isFavorite ? 'text-yellow-500' : 'text-gray-300'}">
                        ⭐
                    </button>
                </div>
            </div>
        </header>

        <main class="max-w-4xl mx-auto px-4 py-6">
            <!-- 三层内容 -->
            <div class="space-y-6">
                <!-- 底层 -->
                <div class="bg-white rounded-xl shadow-sm overflow-hidden fade-in">
                    <div class="layer-bottom p-4 bg-red-50">
                        <h2 class="font-bold text-red-700 mb-2">🔴 ${disease.layerBottom.title}</h2>
                    </div>
                    <div class="p-4 prose prose-sm max-w-none text-gray-700">
                        ${marked(disease.layerBottom.content)}
                    </div>
                </div>

                <!-- 中层 -->
                <div class="bg-white rounded-xl shadow-sm overflow-hidden fade-in" style="animation-delay: 0.1s">
                    <div class="layer-middle p-4 bg-amber-50">
                        <h2 class="font-bold text-amber-700 mb-2">🟡 ${disease.layerMiddle.title}</h2>
                    </div>
                    <div class="p-4 prose prose-sm max-w-none text-gray-700">
                        ${marked(disease.layerMiddle.content)}
                    </div>
                </div>

                <!-- 表层 -->
                <div class="bg-white rounded-xl shadow-sm overflow-hidden fade-in" style="animation-delay: 0.2s">
                    <div class="layer-top p-4 bg-green-50">
                        <h2 class="font-bold text-green-700 mb-2">🟢 ${disease.layerTop.title}</h2>
                    </div>
                    <div class="p-4 prose prose-sm max-w-none text-gray-700">
                        ${marked(disease.layerTop.content)}
                    </div>
                </div>

                <!-- 我的备注 -->
                <div class="bg-white rounded-xl shadow-sm overflow-hidden fade-in" style="animation-delay: 0.3s">
                    <div class="p-4 bg-blue-50">
                        <h2 class="font-bold text-blue-700 mb-2">📝 我的备注</h2>
                    </div>
                    <div class="p-4">
                        <textarea id="noteInput"
                                  placeholder="在这里记录你的学习心得、临床经验、病例总结..."
                                  class="w-full h-32 px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                                  onchange="saveNote('${disease.id}', this.value)">${disease.notes || ''}</textarea>
                        <p class="text-xs text-gray-500 mt-2">自动保存，刷新不丢失</p>
                    </div>
                </div>
            </div>
        </main>
    `;
}

// 简单的 Markdown 解析
function marked(text) {
    return text
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/• (.*?)(\n|$)/g, '<li>$1</li>')
        .replace(/(<li>.*<\/li>)/gs, '<ul class="list-disc pl-5 space-y-1">$1</ul>')
        .replace(/\n/g, '<br>');
}

// 切换收藏
function toggleFavorite(id) {
    let favorites = getFavorites();
    if (favorites.includes(id)) {
        favorites = favorites.filter(f => f !== id);
    } else {
        favorites.unshift(id);
    }
    saveFavorites(favorites);
    if (state.currentView === 'home') {
        renderHome();
    } else {
        renderDetail(id);
    }
}

// 切换搜索
function toggleSearch() {
    state.showSearch = !state.showSearch;
    state.searchQuery = '';
    renderHome();
}

function handleSearch(value) {
    state.searchQuery = value;
    renderHome();
}

// 导航
function showDetail(id) {
    state.currentView = 'detail';
    state.currentDisease = id;
    renderDetail(id);
}

function goHome() {
    state.currentView = 'home';
    state.currentDisease = null;
    renderHome();
}

// 显示添加表单（简化版）
function showAddForm() {
    alert('添加新病种功能开发中！目前可以直接修改 data.js 文件添加内容~');
}

// 初始化
renderHome();

// 注册 Service Worker（PWA支持）
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        console.log('PWA支持已启用，可添加到桌面使用~');
    });
}