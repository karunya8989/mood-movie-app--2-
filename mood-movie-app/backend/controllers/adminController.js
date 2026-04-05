const User = require("../models/User");

exports.getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const adminUsers = await User.countDocuments({ role: "admin" });
    const standardUsers = totalUsers - adminUsers;

    // Aggregate unique movies wishlisted (approximate)
    const usersWithWishlist = await User.find({ wishlist: { $exists: true, $not: { $size: 0 } } }).select("wishlist");
    let totalWishlistedMovies = 0;
    usersWithWishlist.forEach(u => {
      totalWishlistedMovies += u.wishlist.length;
    });

    res.json({
      totalUsers,
      adminUsers,
      standardUsers,
      totalWishlistedMovies,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to load admin stats" });
  }
};
