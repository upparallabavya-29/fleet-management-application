const notFound = (req, res, next) => {
    res.status(404).json({ message: 'This Request Is Not Found' });
};

module.exports = notFound;
