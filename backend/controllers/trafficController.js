
const Transaction = require("../models/Transaction");

// AI Traffic Prediction (rule-based estimate)
exports.getTrafficPrediction = async (req, res) => {
  try {
    const now = new Date();

    const startOfToday = new Date(now);
    startOfToday.setHours(0, 0, 0, 0);

    const startOfTomorrow = new Date(startOfToday);
    startOfTomorrow.setDate(startOfTomorrow.getDate() + 1);

    // Today's vehicle transactions
    const todayTransactions = await Transaction.find({
      createdAt: {
        $gte: startOfToday,
        $lt: startOfTomorrow
      }
    });

    // Count traffic by hour
    const hourlyTraffic = Array(24).fill(0);

    todayTransactions.forEach((transaction) => {
      const hour = new Date(transaction.createdAt).getHours();
      hourlyTraffic[hour]++;
    });

    const currentHour = now.getHours();

    const recentTraffic =
      hourlyTraffic[currentHour] +
      (hourlyTraffic[currentHour - 1] || 0);

    let trafficLevel = "Low";
    let recommendation = "Traffic is normal. Continue regular toll operations.";

    if (recentTraffic >= 20) {
      trafficLevel = "High";
      recommendation = "Heavy traffic expected. Prepare additional toll lanes.";
    } else if (recentTraffic >= 10) {
      trafficLevel = "Medium";
      recommendation = "Moderate traffic detected. Monitor vehicle flow.";
    }

    // Find the busiest hour today
    const busiestHour = hourlyTraffic.indexOf(
      Math.max(...hourlyTraffic)
    );

    res.json({
      success: true,
      predictionType: "Rule-based traffic estimate",
      date: now.toISOString().split("T")[0],
      totalVehiclesToday: todayTransactions.length,
      currentTrafficCount: recentTraffic,
      trafficLevel,
      recommendation,
      busiestHour: `${String(busiestHour).padStart(2, "0")}:00`,
      hourlyTraffic
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
