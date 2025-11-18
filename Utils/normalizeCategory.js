const normalizeCategory = (req, res, next) => {
  if (req.params.category) {
    let category = decodeURIComponent(req.params.category);
    
    // Normalize: capitalize first letter of each word
    category = category
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');

    // Handle special cases
    const specialCases = {
      'ai/ml': 'AI/ML',
      'full stack': 'Full Stack'
    };

    const lowerCategory = category.toLowerCase();
    if (specialCases[lowerCategory]) {
      category = specialCases[lowerCategory];
    }

    req.params.category = category;
  }

  next();
};

module.exports = normalizeCategory;