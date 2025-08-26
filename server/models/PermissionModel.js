import mongoose from 'mongoose';

const permissionSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true, // e.g., 'view_expenses', 'topup_funds'
    },
});

const Permission = mongoose.model('Permission', permissionSchema);
export default Permission;
