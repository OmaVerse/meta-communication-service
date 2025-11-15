const getCurrentIST = () => {
    const nowInIST = new Date(new Date().toLocaleString("en-US", {timeZone: "Asia/Kolkata"}));
    const date = nowInIST.getFullYear() + '-' + 
                 String(nowInIST.getMonth() + 1).padStart(2, '0') + '-' + 
                 String(nowInIST.getDate()).padStart(2, '0');
                 
    const time = String(nowInIST.getHours()).padStart(2, '0') + ':' + 
                 String(nowInIST.getMinutes()).padStart(2, '0') + ':' + 
                 String(nowInIST.getSeconds()).padStart(2, '0');

 
    const isoString = `${date}T${time}.000Z`;
    
    return { date, time, isoString };
};

module.exports = { getCurrentIST };
