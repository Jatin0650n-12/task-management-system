import Task from "../models/task.js";

export const getDashboard = async (req, res) => {
    try {
        const userId = req.user.id;

        const today = new Date();
        today.setUTCHours(0, 0, 0, 0);

        const [
            totalTasks,
            pendingTasks,
            inProgressTasks,
            completedTasks,
            overdueTasks
        ] = await Promise.all([

            Task.countDocuments({ userId }),

            Task.countDocuments({
                userId,
                status: "Pending"
            }),

            Task.countDocuments({
                userId,
                status: "In Progress"
            }),

            Task.countDocuments({
                userId,
                status: "Completed"
            }),

            Task.countDocuments({
                userId,
                dueDate: { $lt: today },
                status: { $ne: "Completed" }
            })

        ]);

        res.status(200).json({
            totalTasks,
            pendingTasks,
            inProgressTasks,
            completedTasks,
            overdueTasks
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Internal server error"
        });
    }
};