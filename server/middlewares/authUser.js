import jwt from 'jsonwebtoken';

const authUser = async (req, res, next) => {
  const { token } = req.cookies;

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not Authorized' });
  }

  try {
    const tokenDecode = jwt.verify(token, process.env.JWT_SECRET);

    if (!tokenDecode?.id) {
      return res.status(401).json({ success: false, message: 'Not Authorized' });
    }

    // Attach safe user reference
    req.user = { _id: tokenDecode.id };
    req.userId = tokenDecode.id;

    next();
  } catch (error) {
    console.log('authUser error:', error.message);
    return res.status(401).json({ success: false, message: 'Invalid token' });
  }
};

export default authUser;