import PocketBase from 'pocketbase';

const pb = new PocketBase('http://127.0.0.1:8090');

pb.autoCancellation(false);

const adminAuth = async () => {
    try {
        const password = ['$', 'T', 'E', 'j', 'u', '1', '6', '0', '9', '$'].join('');
        await pb.admins.authWithPassword('tejjj1604@gmail.com', password);
        console.log('Admin auth successful');
    } catch (e) {
        console.error('Admin auth failed:', e);
    }
};

adminAuth();

export default pb;