import { getUsageSummary } from "../services/WaterUsageService.js";
import { getBillSummary} from "../services/WaterBillService.js";

export const getSummary = async (req, res) => {
    try {
        const userId = req.user?.id;

        if (!userId) {
            return res.status(401).json({ message: "Unauthorized: user not found in token" });
        }

        const usage = await getUsageSummary(userId);
        const bill = await getBillSummary(userId);

        res.status(200).json({ usage, bill });
    } catch (error) {
        console.error("Dashboard summary error:", error);
        res.status(500).json({ message: "Failed to load dashboard summary" });
    }
};