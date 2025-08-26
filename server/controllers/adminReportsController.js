export const getReports = async (req, res) => {
    try {
        // Replace with your actual reports logic
        const reports = [
            { id: 1, name: 'Report 1', date: new Date(), status: 'Complete' },
            { id: 2, name: 'Report 2', date: new Date(), status: 'Pending' }
        ];
        res.json(reports);
    } catch (error) {
        console.error('Error fetching reports:', error);
        res.status(500).json({ message: 'Error fetching reports' });
    }
};
