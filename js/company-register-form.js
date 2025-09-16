document.addEventListener('DOMContentLoaded', () => {
    // Sektörleri yükle
    fetch('/data/sectors.json')
        .then(res => res.json())
        .then(sectors => {
            const sectorSelect = document.getElementById('sector');
            sectors.forEach(sector => {
                const opt = document.createElement('option');
                opt.value = sector;
                opt.textContent = sector;
                sectorSelect.appendChild(opt);
            });
        })
        .catch(err => console.error("Sektör verisi yüklenemedi:", err));

    // NACE kodlarını yükle
    fetch('/data/nace_codes.json')
        .then(res => res.json())
        .then(naceCodes => {
            const naceSelect = document.getElementById('nace_code');
            naceCodes.forEach(code => {
                const opt = document.createElement('option');
                opt.value = code;
                opt.textContent = code;
                naceSelect.appendChild(opt);
            });
        })
        .catch(err => console.error("NACE kod verisi yüklenemedi:", err));
});
