document.addEventListener('DOMContentLoaded', () => {
    // Ünvanları yükle (Sektör çalışanları için)
    fetch('../data/sector_titles.json')
        .then(res => res.json())
        .then(data => {
            const titleSelect = document.getElementById('title');
            titleSelect.innerHTML = '<option value="">Ünvan seçin</option>';
            data.forEach(title => {
                const opt = document.createElement('option');
                opt.value = title;
                opt.textContent = title;
                titleSelect.appendChild(opt);
            });
        })
        .catch(err => console.error("Sektör unvanları yüklenemedi:", err));
});

// Sektör
fetch('../data/sectors.json')
    .then(res => res.json())
    .then(data => {
        const select = document.getElementById('sector');
        data.forEach(item => {
            const opt = document.createElement('option');
            opt.value = item;
            opt.textContent = item;
            select.appendChild(opt);
        });
    });

// NACE
fetch('../data/nace_codes.json')
    .then(res => res.json())
    .then(data => {
        const select = document.getElementById('nace_code');
        data.forEach(item => {
            const opt = document.createElement('option');
            opt.value = item;
            opt.textContent = item;
            select.appendChild(opt);
        });
    });

// Departman (örnek veri)
fetch('../data/departments.json')
    .then(res => res.json())
    .then(data => {
        const select = document.getElementById('department');
        data.forEach(item => {
            const opt = document.createElement('option');
            opt.value = item;
            opt.textContent = item;
            select.appendChild(opt);
        });
    });
/*emre*/