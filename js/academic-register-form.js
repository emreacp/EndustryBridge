document.addEventListener('DOMContentLoaded', () => {
    // Üniversite verilerini yükle
    fetch('/data/universities_departments_full.json')
        .then(res => res.json())
        .then(data => {
            const uniSelect = document.getElementById('university');
            const deptSelect = document.getElementById('department');

            
            const universities = data.map(uni => uni.universite).sort();
            
            universities.forEach(universityName => {
                const option = document.createElement('option');
                option.value = universityName;
                option.textContent = universityName;
                uniSelect.appendChild(option);
            });

            // Üniversite seçildiğinde bölümleri yükle
            uniSelect.addEventListener('change', () => {
                const selectedUniversity = uniSelect.value;
                deptSelect.innerHTML = '<option value="">Bir bölüm seçin</option>';

                if (selectedUniversity) {
                   
                    fetch('/data/university_departments.json')
                        .then(res => res.json())
                        .then(departmentData => {
                            if (departmentData[selectedUniversity]) {
                                departmentData[selectedUniversity].sort().forEach(dept => {
                                    const opt = document.createElement('option');
                                    opt.value = dept;
                                    opt.textContent = dept;
                                    deptSelect.appendChild(opt);
                                });
                            }
                        })
                        .catch(err => {
                            console.error("Bölüm verisi yüklenemedi:", err);
                            
                            const errorOption = document.createElement('option');
                            errorOption.value = "";
                            errorOption.textContent = "Bölüm verileri yüklenemedi";
                            deptSelect.appendChild(errorOption);
                        });
                }
            });
        })
        .catch(err => {
            console.error("Üniversite verisi yüklenemedi:", err);
            // Hata durumunda kullanıcıya bilgi ver
            const uniSelect = document.getElementById('university');
            const errorOption = document.createElement('option');
            errorOption.value = "";
            errorOption.textContent = "Üniversite verileri yüklenemedi";
            uniSelect.appendChild(errorOption);
        });

    // Unvan verisi
    fetch('/data/academic_titles.json')
        .then(res => res.json())
        .then(titles => {
            const titleSelect = document.querySelector('select[name="title"]');
            titleSelect.innerHTML = '<option value="">Ünvan seçin</option>';

            titles.forEach(title => {
                const opt = document.createElement('option');
                opt.value = title;
                opt.textContent = title;
                titleSelect.appendChild(opt);
            });
        })
        .catch(err => {
            console.error("Unvan verisi yüklenemedi:", err);
            const titleSelect = document.querySelector('select[name="title"]');
            const errorOption = document.createElement('option');
            errorOption.value = "";
            errorOption.textContent = "Ünvan verileri yüklenemedi";
            titleSelect.appendChild(errorOption);
        });
});
