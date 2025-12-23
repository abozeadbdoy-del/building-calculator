document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('buildingForm');
    const resultsSection = document.getElementById('resultsSection');
    const exchangeRateInput = document.getElementById('exchangeRate');
    
    // معاملات الحساب
    const CONCRETE_MIX_RATIO = {
        cement: 1,
        sand: 3,
        gravel:3
    };
    
    const MORTAR_MIX_RATIO = {
        cement: 1,
        sand: 6
    };
    
    const CEMENT_PER_CUBIC_METER = 6;
    const STEEL_PER_CUBIC_METER = 0.09;
    const MORTAR_PER_SQ_METER = 0.025;
    
    // متغيرات العملة
    let currentExchangeRate = 14000; // ليرة سورية للدولار
    let displayCurrency = 'syp'; // syp أو usd
    
    // تحديث عرض سعر الصرف
    function updateExchangeDisplay() {
        currentExchangeRate = parseFloat(exchangeRateInput.value);
        const usdPerSYP = (1 / currentExchangeRate).toFixed(6);
        
        document.getElementById('sypValue').textContent = 
            formatNumber(currentExchangeRate) + ' ليرة';
        document.getElementById('usdValue').textContent = 
            usdPerSYP + ' دولار';
        document.getElementById('currentExchangeRate').textContent = 
            formatNumber(currentExchangeRate);
    }
    
    // تحديث سعر الصرف عند التغيير
    exchangeRateInput.addEventListener('input', function() {
        updateExchangeDisplay();
        if (resultsSection.style.display === 'block') {
            calculateCosts();
        }
    });
    
    // تبديل عرض العملة
    document.querySelectorAll('.currency-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            // إزالة النشط من جميع الأزرار
            document.querySelectorAll('.currency-btn').forEach(b => {
                b.classList.remove('active');
            });
            
            // إضافة النشط للزر المحدد
            this.classList.add('active');
            
            // تغيير العملة المعروضة
            displayCurrency = this.getAttribute('data-currency');
            toggleCurrencyDisplay(displayCurrency);
        });
    });
    
    // تبديل عرض العملة
    function toggleCurrencyDisplay(currency) {
        const sypColumns = document.querySelectorAll('.syp-currency');
        const usdColumns = document.querySelectorAll('.usd-currency');
        const sypTotals = document.querySelectorAll('[id$="SYP"]');
        const usdTotals = document.querySelectorAll('[id$="USD"]');
        
        if (currency === 'syp') {
            sypColumns.forEach(el => el.style.display = 'block');
            usdColumns.forEach(el => el.style.display = 'none');
            sypTotals.forEach(el => el.style.display = 'inline');
            usdTotals.forEach(el => el.style.display = 'none');
        } else {
            sypColumns.forEach(el => el.style.display = 'none');
            usdColumns.forEach(el => el.style.display = 'block');
            sypTotals.forEach(el => el.style.display = 'none');
            usdTotals.forEach(el => el.style.display = 'inline');
        }
    }
    
    // إرسال النموذج
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        calculateCosts();
    });
    
    // إعادة تعيين
    form.addEventListener('reset', function() {
        resultsSection.style.display = 'none';
    });
    
    // دالة الحساب الرئيسية
    function calculateCosts() {
        // تحديث سعر الصرف
        updateExchangeDisplay();
        
        // جمع البيانات
        const inputs = getInputValues();
        
        // حساب الكميات
        const quantities = calculateQuantities(inputs);
        
        // حساب التكاليف بالليرة السورية
        const costsSYP = calculateMaterialCosts(quantities, inputs);
        
        // حساب التكاليف بالدولار
        const costsUSD = convertToUSD(costsSYP);
        
        // عرض النتائج
        displayResults(quantities, costsSYP, costsUSD);
        
        // إظهار النتائج
        resultsSection.style.display = 'block';
        resultsSection.scrollIntoView({ behavior: 'smooth' });
    }
    
    // جمع قيم المدخلات
    function getInputValues() {
        return {
            // أبعاد البيتون
            roofArea: parseFloat(document.getElementById('roofArea').value),
            roofThickness: parseFloat(document.getElementById('roofThickness').value),
            columnsCount: parseInt(document.getElementById('columnsCount').value),
            columnLength: parseFloat(document.getElementById('columnLength').value),
            columnWidth: parseFloat(document.getElementById('columnWidth').value),
            columnHeight: parseFloat(document.getElementById('columnHeight').value),
            beamLength: parseFloat(document.getElementById('beamLength').value),
            beamWidth: parseFloat(document.getElementById('beamWidth').value),
            beamHeight: parseFloat(document.getElementById('beamHeight').value),
            
            // أبعاد الجدران
            wallsLength: parseFloat(document.getElementById('wallsLength').value),
            wallsHeight: parseFloat(document.getElementById('wallsHeight').value),
            brickType: parseInt(document.getElementById('brickType').value),
            
            // أسعار البيتون (ليرة سورية)
            cementPrice: parseFloat(document.getElementById('cementPrice').value),
            sandConcretePrice: parseFloat(document.getElementById('sandConcretePrice').value),
            gravelPrice: parseFloat(document.getElementById('gravelPrice').value),
            steelPrice: parseFloat(document.getElementById('steelPrice').value),
            concreteLaborPrice: parseFloat(document.getElementById('concreteLaborPrice').value),
            
            // أسعار الجدران (ليرة سورية)
            brickPrice: parseFloat(document.getElementById('brickPrice').value),
            sandBuildingPrice: parseFloat(document.getElementById('sandBuildingPrice').value),
            brickLaborPrice: parseFloat(document.getElementById('brickLaborPrice').value),
            
            // أسعار الماء (ليرة سورية)
            waterBarrelPrice: parseFloat(document.getElementById('waterBarrelPrice').value),
            barrelCapacity: parseFloat(document.getElementById('barrelCapacity').value),
            waterForConcrete: parseFloat(document.getElementById('waterForConcrete').value),
            waterForMortar: parseFloat(document.getElementById('waterForMortar').value),
            waterForCuring: parseFloat(document.getElementById('waterForCuring').value),
            curingDays: parseInt(document.getElementById('curingDays').value)
        };
    }
    
    // حساب الكميات المطلوبة
    function calculateQuantities(inputs) {
        // حساب حجم البيتون
        const roofVolume = inputs.roofArea * inputs.roofThickness;
        const columnVolume = inputs.columnsCount * inputs.columnLength * inputs.columnWidth * inputs.columnHeight;
        const beamVolume = inputs.beamLength * inputs.beamWidth * inputs.beamHeight;
        const totalConcreteVolume = roofVolume + columnVolume + beamVolume;
        
        // حساب مواد البيتون
        const totalPartsConcrete = CONCRETE_MIX_RATIO.cement + CONCRETE_MIX_RATIO.sand + CONCRETE_MIX_RATIO.gravel;
        const partVolumeConcrete = totalConcreteVolume / totalPartsConcrete;
        
        const sandConcrete = partVolumeConcrete * CONCRETE_MIX_RATIO.sand;
        const gravel = partVolumeConcrete * CONCRETE_MIX_RATIO.gravel;
        const cementConcreteBags = Math.ceil(totalConcreteVolume * CEMENT_PER_CUBIC_METER);
        const steelTons = totalConcreteVolume * STEEL_PER_CUBIC_METER;
        
        // حساب مواد الجدران
        const wallsArea = inputs.wallsLength * inputs.wallsHeight;
        const mortarVolume = wallsArea * MORTAR_PER_SQ_METER;
        
        const totalPartsMortar = MORTAR_MIX_RATIO.cement + MORTAR_MIX_RATIO.sand;
        const partVolumeMortar = mortarVolume / totalPartsMortar;
        
        const sandBuilding = partVolumeMortar * MORTAR_MIX_RATIO.sand;
        const cementBuildingBags = Math.ceil(mortarVolume * CEMENT_PER_CUBIC_METER * 0.7);
        const bricksCount = Math.ceil(wallsArea * inputs.brickType);
        
        // حساب الماء المطلوب
        const waterForConcrete = totalConcreteVolume * inputs.waterForConcrete;
        const waterForMortar = mortarVolume * inputs.waterForMortar;
        const waterForCuring = inputs.roofArea * inputs.waterForCuring * inputs.curingDays;
        const totalWaterLiters = waterForConcrete + waterForMortar + waterForCuring;
        const waterBarrels = Math.ceil(totalWaterLiters / inputs.barrelCapacity);
        
        return {
            // البيتون
            concreteVolume: totalConcreteVolume,
            sandConcrete: sandConcrete,
            gravel: gravel,
            cementConcreteBags: cementConcreteBags,
            steelTons: steelTons,
            
            // الجدران
            wallsArea: wallsArea,
            sandBuilding: sandBuilding,
            cementBuildingBags: cementBuildingBags,
            bricksCount: bricksCount,
            
            // الماء
            totalWaterLiters: totalWaterLiters,
            waterBarrels: waterBarrels
        };
    }
    
    // حساب التكاليف بالليرة السورية
    function calculateMaterialCosts(quantities, inputs) {
        // تكاليف البيتون (ليرة سورية)
        const costCementConcrete = quantities.cementConcreteBags * inputs.cementPrice;
        const costSandConcrete = quantities.sandConcrete * inputs.sandConcretePrice;
        const costGravel = quantities.gravel * inputs.gravelPrice;
        const costSteel = quantities.steelTons * inputs.steelPrice;
        const costConcreteLabor = quantities.concreteVolume * inputs.concreteLaborPrice;
        
        // تكاليف الجدران (ليرة سورية)
        const costBricks = quantities.bricksCount * inputs.brickPrice;
        const costCementBuilding = quantities.cementBuildingBags * inputs.cementPrice;
        const costSandBuilding = quantities.sandBuilding * inputs.sandBuildingPrice;
        const costBrickLabor = quantities.wallsArea * inputs.brickLaborPrice;
        
        // تكاليف الماء (ليرة سورية)
        const costWater = quantities.waterBarrels * inputs.waterBarrelPrice;
        
        // الإجماليات (ليرة سورية)
        const totalConcreteCost = costCementConcrete + costSandConcrete + costGravel + costSteel + costConcreteLabor;
        const totalWallsCost = costBricks + costCementBuilding + costSandBuilding + costBrickLabor;
        const grandTotal = totalConcreteCost + totalWallsCost + costWater;
        
        return {
            // البيتون
            costCementConcrete: costCementConcrete,
            costSandConcrete: costSandConcrete,
            costGravel: costGravel,
            costSteel: costSteel,
            costConcreteLabor: costConcreteLabor,
            totalConcreteCost: totalConcreteCost,
            
            // الجدران
            costBricks: costBricks,
            costCementBuilding: costCementBuilding,
            costSandBuilding: costSandBuilding,
            costBrickLabor: costBrickLabor,
            totalWallsCost: totalWallsCost,
            
            // الماء
            costWater: costWater,
            
            // الإجمالي
            grandTotal: grandTotal
        };
    }
    
    // تحويل التكاليف للدولار
    function convertToUSD(costsSYP) {
        const costsUSD = {};
        
        for (const key in costsSYP) {
            costsUSD[key] = costsSYP[key] / currentExchangeRate;
        }
        
        return costsUSD;
    }
    
    // عرض النتائج
    function displayResults(quantities, costsSYP, costsUSD) {
        // عرض الكميات
        document.getElementById('concreteVolume').textContent = quantities.concreteVolume.toFixed(2);
        document.getElementById('sandConcreteNeeded').textContent = quantities.sandConcrete.toFixed(2);
        document.getElementById('gravelNeeded').textContent = quantities.gravel.toFixed(2);
        document.getElementById('cementConcreteBags').textContent = quantities.cementConcreteBags.toLocaleString();
        document.getElementById('steelNeeded').textContent = quantities.steelTons.toFixed(3);
        document.getElementById('wallsArea').textContent = quantities.wallsArea.toFixed(2);
        document.getElementById('sandBuildingNeeded').textContent = quantities.sandBuilding.toFixed(2);
        document.getElementById('cementBuildingBags').textContent = quantities.cementBuildingBags.toLocaleString();
        document.getElementById('bricksCount').textContent = quantities.bricksCount.toLocaleString();
        document.getElementById('waterNeeded').textContent = Math.round(quantities.totalWaterLiters).toLocaleString();
        document.getElementById('waterBarrels').textContent = quantities.waterBarrels.toLocaleString();
        
        // عرض التكاليف بالليرة السورية
        document.getElementById('costCementConcreteSYP').textContent = formatCurrencySYP(costsSYP.costCementConcrete);
        document.getElementById('costSandConcreteSYP').textContent = formatCurrencySYP(costsSYP.costSandConcrete);
        document.getElementById('costGravelSYP').textContent = formatCurrencySYP(costsSYP.costGravel);
        document.getElementById('costSteelSYP').textContent = formatCurrencySYP(costsSYP.costSteel);
        document.getElementById('costConcreteLaborSYP').textContent = formatCurrencySYP(costsSYP.costConcreteLabor);
        document.getElementById('costBricksSYP').textContent = formatCurrencySYP(costsSYP.costBricks);
        document.getElementById('costCementBuildingSYP').textContent = formatCurrencySYP(costsSYP.costCementBuilding);
        document.getElementById('costSandBuildingSYP').textContent = formatCurrencySYP(costsSYP.costSandBuilding);
        document.getElementById('costBrickLaborSYP').textContent = formatCurrencySYP(costsSYP.costBrickLabor);
        document.getElementById('costWaterSYP').textContent = formatCurrencySYP(costsSYP.costWater);
        
        // عرض التكاليف بالدولار
        document.getElementById('costCementConcreteUSD').textContent = formatCurrencyUSD(costsUSD.costCementConcrete);
        document.getElementById('costSandConcreteUSD').textContent = formatCurrencyUSD(costsUSD.costSandConcrete);
        document.getElementById('costGravelUSD').textContent = formatCurrencyUSD(costsUSD.costGravel);
        document.getElementById('costSteelUSD').textContent = formatCurrencyUSD(costsUSD.costSteel);
        document.getElementById('costConcreteLaborUSD').textContent = formatCurrencyUSD(costsUSD.costConcreteLabor);
        document.getElementById('costBricksUSD').textContent = formatCurrencyUSD(costsUSD.costBricks);
        document.getElementById('costCementBuildingUSD').textContent = formatCurrencyUSD(costsUSD.costCementBuilding);
        document.getElementById('costSandBuildingUSD').textContent = formatCurrencyUSD(costsUSD.costSandBuilding);
        document.getElementById('costBrickLaborUSD').textContent = formatCurrencyUSD(costsUSD.costBrickLabor);
        document.getElementById('costWaterUSD').textContent = formatCurrencyUSD(costsUSD.costWater);
        
        // عرض الإجماليات
        document.getElementById('totalConcreteCostSYP').textContent = formatCurrencySYP(costsSYP.totalConcreteCost);
        document.getElementById('totalWallsCostSYP').textContent = formatCurrencySYP(costsSYP.totalWallsCost);
        document.getElementById('grandTotalSYP').textContent = formatCurrencySYP(costsSYP.grandTotal);
        
        document.getElementById('totalConcreteCostUSD').textContent = formatCurrencyUSD(costsUSD.totalConcreteCost);
        document.getElementById('totalWallsCostUSD').textContent = formatCurrencyUSD(costsUSD.totalWallsCost);
        document.getElementById('grandTotalUSD').textContent = formatCurrencyUSD(costsUSD.grandTotal);
    }
    
    // تنسيق العملة - الليرة السورية
    function formatCurrencySYP(amount) {
        return formatNumber(amount) + ' ل.س';
    }
    
    // تنسيق العملة - الدولار الأمريكي
    function formatCurrencyUSD(amount) {
        if (amount >= 1000) {
            return amount.toLocaleString('en-US', {
                style: 'currency',
                currency: 'USD',
                minimumFractionDigits: 0,
                maximumFractionDigits: 0
            });
        } else if (amount >= 100) {
            return amount.toLocaleString('en-US', {
                style: 'currency',
                currency: 'USD',
                minimumFractionDigits: 0,
                maximumFractionDigits: 0
            });
        } else {
            return amount.toLocaleString('en-US', {
                style: 'currency',
                currency: 'USD',
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            });
        }
    }
    
    // تنسيق الأرقام
    function formatNumber(num) {
        return num.toLocaleString('ar-SY');
    }
    
    // حساب تلقائي عند تغيير القيم
    const inputs = form.querySelectorAll('input, select');
    inputs.forEach(input => {
        input.addEventListener('input', function() {
            if (resultsSection.style.display === 'block') {
                calculateCosts();
            }
        });
    });
    
    // تهيئة أولية
    updateExchangeDisplay();
    calculateCosts();
});