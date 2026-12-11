module.exports = (Model, getFilter) => async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 5;
  const skip = (page - 1) * limit;
  const sortBy = req.query.sort || "createdAt";
  const order = req.query.order === "desc" ? -1 : 1;

  const filter = getFilter ? await getFilter(req) : {};
  if (filter === null) {
    res.paginatedResults = {
      page,
      limit,
      totalPages: 0,
      totalResults: 0,
      data: [],
    };
    return next();
  }

  const [results, total] = await Promise.all([
    Model.find(filter).sort({ [sortBy]: order }).skip(skip).limit(limit),
    Model.countDocuments(filter),
  ]);
  res.paginatedResults = {
    page,
    limit,
    totalPages: Math.ceil(total / limit),
    totalResults: total,
    data: results,
  };
  next();
};
