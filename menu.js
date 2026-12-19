const chai = [
  ["Karak Chai", 45, ["Heating milk and water", "Adding tea and simmering", "Straining and serving"]],
  ["Doodh Patti", 55, ["Heating milk", "Simmering tea in milk", "Straining and serving"]],
  ["Masala Chai", 60, ["Heating milk and water", "Adding tea and spices", "Simmering, straining and serving"]],
  ["Kashmiri Chai", 90, ["Preparing the tea base", "Simmering and developing colour", "Finishing and serving"]],
  ["Green Tea", 35, ["Heating water", "Steeping green tea", "Serving"]],
  ["Gur Wali Chai", 55, ["Heating milk and water", "Brewing tea", "Adding gur and serving"]],
  ["Matka Chai", 65, ["Brewing strong chai", "Heating the matka", "Pouring and serving"]],
  ["Vanilla Creamy Chai", 75, ["Heating milk", "Brewing tea with vanilla", "Adding creamy finish and serving"]],
  ["Lemon Kahwa", 40, ["Heating water", "Steeping kahwa", "Adding lemon and serving"]],
  ["Elaichi Chai", 50, ["Heating milk and water", "Brewing with cardamom", "Straining and serving"]]
].map(([name, seconds, steps]) => ({ name, seconds, steps, price: 0, category: "Chai" }));

const food = [
  ["Pakoray", 50], ["Samosa", 45], ["Sooper Biscuit", 15], ["Candi Biscuit", 15],
  ["Prince Biscuit", 15], ["Rusk", 15], ["Aloo Paratha", 120], ["Plain Paratha", 90],
  ["Halwa Puri", 150], ["Chicken Patties", 90]
].map(([name, seconds]) => ({ name, seconds, steps: ["Preparing your item", "Finishing and serving"], price: 0, category: "Food & Snacks" }));

module.exports = [...chai, ...food];