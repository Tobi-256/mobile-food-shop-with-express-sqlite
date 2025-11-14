/**
 * Image Map - Mapping tên file ảnh với require() của assets
 * Sử dụng để load ảnh từ assets folder
 */

export const getProductImageSource = (imageUri, defaultImage = null) => {
    if (!imageUri) {
        return defaultImage || require('../../assets/phobo.png');
    }
    
    // Nếu là URI (bắt đầu với file:// hoặc http://)
    if (imageUri.startsWith('file://') || imageUri.startsWith('http://') || imageUri.startsWith('https://')) {
        return { uri: imageUri };
    }
    
    // Nếu là tên file từ assets
    const imageMap = {
        // Món chính
        'phobo.png': require('../../assets/phobo.png'),
        'buncha.png': require('../../assets/buncha.png'),
        'comtam.png': require('../../assets/comtam.png'),
        'bundaumamtom.png': require('../../assets/bundaumamtom.png'),
        'bunbohue.png': require('../../assets/bunbohue.png'),
        'banhxeo.png': require('../../assets/banhxeo.png'),
        'miquang.png': require('../../assets/miquang.png'),
        'bunrieu.png': require('../../assets/bunrieu.png'),
        'chaolong.png': require('../../assets/chaolong.png'),
        
        // Đồ ăn nhanh
        'banhmi.png': require('../../assets/banhmi.png'),
        
        // Đồ uống
        'capheden.png': require('../../assets/capheden.png'),
        'caphesua.png': require('../../assets/caphesua.png'),
        'nuoccam.png': require('../../assets/nuoccam.png'),
        'sinhtobo.png': require('../../assets/sinhtobo.png'),
        
        // Tráng miệng
        'banhflan.png': require('../../assets/banhflan.png'),
        'chethai.png': require('../../assets/chethai.png'),
        'kemdua.png': require('../../assets/kemdua.png'),
        'banhtieu.png': require('../../assets/banhtieu.png'),
    };
    
    return imageMap[imageUri] || (defaultImage || require('../../assets/phobo.png'));
};

