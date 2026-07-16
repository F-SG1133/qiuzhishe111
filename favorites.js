
document.addEventListener('DOMContentLoaded', function() {
    // 1. Identify the current page
    // Prioritize explicitly set relative path (window.pagePath) for file:// protocol compatibility
    // Fallback to pathname (decodeURIComponent to handle Chinese characters)
    const currentPath = window.pagePath || decodeURIComponent(window.location.pathname);
    
    // 2. Setup Favorite Button (handle multiple buttons)
    const favBtns = document.querySelectorAll('.favorite-btn');
    if (favBtns.length > 0) {
        favBtns.forEach(btn => {
            checkFavoriteStatus(btn, currentPath);
            btn.addEventListener('click', function() {
                toggleFavorite(btn, currentPath);
            });
        });
    }

    // 3. Render Favorites if on gerenzhuye.html
    // Check if we are on the profile page
    if (window.location.href.includes('gerenzhuye.html')) {
        renderFavorites();
        
        // Setup filter tabs
        const tabs = document.querySelectorAll('.favorite-tab');
        tabs.forEach(tab => {
            tab.addEventListener('click', function() {
                // Remove active class from all
                tabs.forEach(t => t.classList.remove('active'));
                // Add to current
                this.classList.add('active');
                // Filter
                const filter = this.textContent.trim();
                renderFavorites(filter);
            });
        });
    }

    // Inject styles for favorite button to ensure visibility
    const style = document.createElement('style');
    style.textContent = `
        .favorite-btn.active {
            color: #FF6B00 !important;
            background-color: rgba(255, 107, 0, 0.1) !important;
        }
        .favorite-btn.active i {
            color: #FF6B00 !important;
        }
    `;
    document.head.appendChild(style);
});

function getFavorites() {
    return JSON.parse(localStorage.getItem('myFavorites') || '[]');
}

function checkFavoriteStatus(btn, url) {
    const favorites = getFavorites();
    // Normalize: if url is absolute/pathname, ensure consistent leading slash
    // If it's a relative path (no leading slash), keep it as is
    const normUrl = (url.startsWith('/') || url.includes(':')) ? url : url;
    
    const isFav = favorites.some(item => item.url === normUrl);
    
    // Check for inner elements to update selectively
    const icon = btn.querySelector('i');
    const text = btn.querySelector('p') || btn.querySelector('span');

    if (isFav) {
        btn.classList.add('active');
        if (icon) icon.className = 'fas fa-star';
        else if (!text) btn.innerHTML = '<i class="fas fa-star"></i>';
        
        if (text) text.textContent = '已收藏';
        btn.title = "取消收藏";
    } else {
        btn.classList.remove('active');
        if (icon) icon.className = 'far fa-star';
        else if (!text) btn.innerHTML = '<i class="far fa-star"></i>';
        
        if (text) text.textContent = '收藏';
        btn.title = "收藏本页";
    }
}

function toggleFavorite(btn, url) {
    let favorites = getFavorites();
    const normUrl = (url.startsWith('/') || url.includes(':')) ? url : url;
    
    const index = favorites.findIndex(item => item.url === normUrl);
    
    if (index !== -1) {
        // Remove
        favorites.splice(index, 1);
        // Notification could be better, but alert is simple
        alert('已取消收藏');
    } else {
        // Add
        const title = document.title.split('-')[0].split('|')[0].trim() || '未知页面';
        
        // Try to find a hero icon or image
        let iconClass = 'fas fa-basketball-ball';
        const heroIcon = document.querySelector('.hero-image i');
        if (heroIcon) {
            iconClass = heroIcon.className;
        } else {
            // Try to infer from title/type
            if (title.includes('视频')) iconClass = 'fas fa-video';
            else if (title.includes('装备')) iconClass = 'fas fa-tshirt';
            else if (title.includes('赛事')) iconClass = 'fas fa-trophy';
            else if (title.includes('健康')) iconClass = 'fas fa-heartbeat';
        }
        
        // Determine type
        let type = 'article';
        if (url.includes('视频') || title.includes('视频')) type = 'video';
        else if (url.includes('装备') || title.includes('装备')) type = 'equipment';
        else if (url.includes('赛事') || title.includes('赛事')) type = 'match';
        
        // Description
        let desc = '';
        const metaDesc = document.querySelector('meta[name="description"]');
        if (metaDesc) desc = metaDesc.content;
        else {
            const firstP = document.querySelector('.article-section p') || document.querySelector('p');
            if (firstP) desc = firstP.textContent.substring(0, 50) + '...';
        }

        favorites.push({
            url: normUrl,
            title: title,
            date: new Date().toLocaleDateString(),
            type: type,
            icon: iconClass,
            description: desc
        });
        alert('已添加到收藏！');
    }
    
    localStorage.setItem('myFavorites', JSON.stringify(favorites));
    
    // Update all buttons on the page
    const favBtns = document.querySelectorAll('.favorite-btn');
    favBtns.forEach(b => checkFavoriteStatus(b, url));
}

function renderFavorites(filter = '全部') {
    const grid = document.querySelector('.favorites-grid');
    if (!grid) return;
    
    let favorites = getFavorites();
    
    // Filter logic
    if (filter === '图文') {
        favorites = favorites.filter(item => item.type !== 'video');
    } else if (filter === '视频') {
        favorites = favorites.filter(item => item.type === 'video');
    }
    // Note: '全部' does nothing
    
    grid.innerHTML = '';
    
    if (favorites.length === 0) {
        grid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: #777; padding: 40px;">暂无收藏内容，快去浏览添加吧！</p>';
        return;
    }
    
    favorites.forEach(item => {
        const div = document.createElement('div');
        div.className = 'favorite-item';
        
        // Use the URL as is to support both file:// (absolute) and http:// (relative/absolute) correctly
        // If it starts with /, it's absolute from root (drive or domain).
        const linkUrl = item.url;
        
        div.innerHTML = `
            <a href="${linkUrl}" style="text-decoration: none; color: inherit; display: block; height: 100%;">
                <div class="favorite-image">
                    <i class="${item.icon}" style="font-size: 3rem; color: white;"></i>
                </div>
                <div class="favorite-info">
                    <div class="favorite-title">${item.title}</div>
                    <div class="favorite-description" style="font-size: 0.85rem; color: #777; margin-bottom: 10px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">${item.description}</div>
                    <div class="favorite-meta">
                        <span>${item.date}</span>
                        <span style="background: #f0f0f0; padding: 2px 8px; border-radius: 4px; font-size: 0.8rem;">${getTypeName(item.type)}</span>
                    </div>
                </div>
            </a>
        `;
        grid.appendChild(div);
    });
}

function getTypeName(type) {
    const map = {
        'video': '视频',
        'equipment': '装备',
        'article': '文章',
        'match': '赛事'
    };
    return map[type] || '其他';
}
