
const User = require('../model/User');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const nodemailer = require('nodemailer');

const generateToken = (userId, email, role) => {
    return jwt.sign(
        { userId, email, role },
        process.env.JWT_SECRET || 'your_jwt_secret_key',
        { expiresIn: '7d' }
    );
};


const createTransporter = () => {

    if (process.env.EMAIL_SERVICE === 'gmail') {
        return nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASSWORD
            }
        });
    }
    
    // For Outlook/Hotmail
    if (process.env.EMAIL_SERVICE === 'outlook') {
        return nodemailer.createTransport({
            service: 'hotmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASSWORD
            }
        });
    }
    
    // Default SMTP
    return nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: process.env.SMTP_PORT || 587,
        secure: false,
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASSWORD
        }
    });
};

// Send password reset email
const sendResetPasswordEmail = async (email, resetToken, userName) => {
    try {
        // Create reset URL
        const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password/${resetToken}`;
        
        // Email HTML template
        const htmlTemplate = `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Password Reset Request</title>
                <style>
                    body {
                        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                        line-height: 1.6;
                        color: #333;
                        max-width: 600px;
                        margin: 0 auto;
                        padding: 20px;
                    }
                    .header {
                        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                        color: white;
                        padding: 30px;
                        text-align: center;
                        border-radius: 10px 10px 0 0;
                    }
                    .content {
                        background: #f9f9f9;
                        padding: 30px;
                        border-radius: 0 0 10px 10px;
                        border: 1px solid #e0e0e0;
                        border-top: none;
                    }
                    .button {
                        display: inline-block;
                        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                        color: white;
                        padding: 12px 30px;
                        text-decoration: none;
                        border-radius: 5px;
                        margin: 20px 0;
                        font-weight: bold;
                    }
                    .footer {
                        text-align: center;
                        margin-top: 20px;
                        font-size: 12px;
                        color: #666;
                    }
                    .warning {
                        color: #e74c3c;
                        font-size: 14px;
                        margin-top: 20px;
                        padding: 10px;
                        background: #fdecea;
                        border-radius: 5px;
                    }
                    .code-box {
                        background: #f0f0f0;
                        padding: 15px;
                        border-radius: 5px;
                        font-family: monospace;
                        font-size: 18px;
                        text-align: center;
                        letter-spacing: 2px;
                        margin: 20px 0;
                    }
                </style>
            </head>
            <body>
                <div class="header">
                    <h1>Job Portal</h1>
                    <p>Password Reset Request</p>
                </div>
                <div class="content">
                    <h2>Hello ${userName},</h2>
                    <p>We received a request to reset your password for your Job Portal account.</p>
                    <p>Click the button below to reset your password:</p>
                    <div style="text-align: center;">
                        <a href="${resetUrl}" class="button">Reset Password</a>
                    </div>
                    <p>Or copy and paste this link into your browser:</p>
                    <p style="background: #f0f0f0; padding: 10px; border-radius: 5px; word-break: break-all;">
                        ${resetUrl}
                    </p>
                    <div class="warning">
                        ⚠️ This link will expire in <strong>10 minutes</strong> for security reasons.
                    </div>
                    <p>If you didn't request this, please ignore this email and your password will remain unchanged.</p>
                    <p>For security reasons, never share this link with anyone.</p>
                    <hr>
                    <p style="font-size: 12px; color: #666;">This is an automated message, please do not reply to this email.</p>
                </div>
                <div class="footer">
                    <p>© 2024 Job Portal. All rights reserved.</p>
                </div>
            </body>
            </html>
        `;

        const transporter = createTransporter();
        
        const mailOptions = {
            from: `"Job Portal" <${process.env.EMAIL_FROM || process.env.EMAIL_USER}>`,
            to: email,
            subject: '🔐 Password Reset Request - Job Portal',
            html: htmlTemplate,
            text: `Hello ${userName},\n\nYou requested a password reset.\n\nClick this link to reset your password: ${resetUrl}\n\nThis link expires in 10 minutes.\n\nIf you didn't request this, ignore this email.\n\n- Job Portal Team`
        };

        const info = await transporter.sendMail(mailOptions);
        console.log(`✓ Reset password email sent to ${email}`);
        console.log(`📧 Message ID: ${info.messageId}`);
        return true;
        
    } catch (error) {
        console.error('✗ Email sending failed:', error.message);
        return false;
    }
};

// Send welcome email (optional)
const sendWelcomeEmail = async (email, userName) => {
    try {
        const transporter = createTransporter();
        
        const htmlTemplate = `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <title>Welcome to Job Portal</title>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: #4CAF50; color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0; }
                    .content { padding: 20px; background: #f9f9f9; border-radius: 0 0 10px 10px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>Welcome to Job Portal! 🎉</h1>
                    </div>
                    <div class="content">
                        <h2>Hello ${userName},</h2>
                        <p>Thank you for registering with Job Portal. We're excited to help you find your dream job!</p>
                        <p>Get started by:</p>
                        <ul>
                            <li>Completing your profile</li>
                            <li>Uploading your resume</li>
                            <li>Browsing available positions</li>
                        </ul>
                        <p>Best regards,<br><strong>Job Portal Team</strong></p>
                    </div>
                </div>
            </body>
            </html>
        `;
        
        const mailOptions = {
            from: `"Job Portal" <${process.env.EMAIL_FROM || process.env.EMAIL_USER}>`,
            to: email,
            subject: '🎉 Welcome to Job Portal!',
            html: htmlTemplate
        };
        
        await transporter.sendMail(mailOptions);
        console.log(`✓ Welcome email sent to ${email}`);
        return true;
        
    } catch (error) {
        console.error('✗ Welcome email failed:', error.message);
        return false;
    }
};

// ==================== AUTHENTICATION CONTROLLERS ====================

// @desc    Register new user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res) => {
    try {
        const { fullName, email, password, phoneNumber, role } = req.body;

        // Check required fields
        if (!fullName || !email || !password || !phoneNumber) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields: fullName, email, password, phoneNumber'
            });
        }

        // Validate password length
        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 6 characters long'
            });
        }

        // Check if user exists
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(409).json({
                success: false,
                message: 'Email already registered. Please login.'
            });
        }

        // Create user
        const user = await User.create({
            fullName,
            email,
            password,
            phoneNumber,
            role: role || 'jobseeker'
        });

        // Send welcome email (don't fail registration if email fails)
        try {
            await sendWelcomeEmail(user.email, user.fullName.split(' ')[0]);
        } catch (emailError) {
            console.log('Welcome email not sent, but user registered successfully');
        }

        // Generate token
        const token = generateToken(user._id, user.email, user.role);

        res.status(201).json({
            success: true,
            message: 'Registration successful',
            data: {
                user: {
                    id: user._id,
                    fullName: user.fullName,
                    email: user.email,
                    phoneNumber: user.phoneNumber,
                    role: user.role
                },
                token
            }
        });

    } catch (error) {
        console.error('Register error:', error);
        
        if (error.name === 'ValidationError') {
            const errors = Object.values(error.errors).map(err => err.message);
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors
            });
        }

        res.status(500).json({
            success: false,
            message: 'Server error during registration'
        });
    }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Check required fields
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please provide email and password'
            });
        }

        // Find user with password field
        const user = await User.findOne({ email }).select('+password');
        
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        // Check if account is active
        if (!user.isActive) {
            return res.status(401).json({
                success: false,
                message: 'Account is deactivated. Please contact support.'
            });
        }

        // Verify password
        const isMatch = await user.comparePassword(password);
        
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        // Update last login
        user.lastLogin = Date.now();
        await user.save();

        // Generate token
        const token = generateToken(user._id, user.email, user.role);

        res.status(200).json({
            success: true,
            message: 'Login successful',
            data: {
                user: {
                    id: user._id,
                    fullName: user.fullName,
                    email: user.email,
                    phoneNumber: user.phoneNumber,
                    role: user.role
                },
                token
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during login'
        });
    }
};

// @desc    Forgot password - Send reset token via email
// @route   POST /api/auth/forgot-password
// @access  Public
exports.forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: 'Please provide email address'
            });
        }

        // Find user
        const user = await User.findOne({ email });
        
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'No account found with this email address'
            });
        }

        // Generate reset token
        const resetToken = user.getResetPasswordToken();
        await user.save({ validateBeforeSave: false });

        // Send email with reset token
        const emailSent = await sendResetPasswordEmail(
            user.email, 
            resetToken, 
            user.fullName.split(' ')[0]
        );

        if (!emailSent) {
            // Reset the token fields if email fails
            user.resetPasswordToken = undefined;
            user.resetPasswordExpire = undefined;
            await user.save({ validateBeforeSave: false });
            
            return res.status(500).json({
                success: false,
                message: 'Failed to send reset email. Please try again later.'
            });
        }

        res.status(200).json({
            success: true,
            message: `Password reset link sent to ${email}. Please check your inbox. Link expires in 10 minutes.`
        });

    } catch (error) {
        console.error('Forgot password error:', error);
        
        res.status(500).json({
            success: false,
            message: 'Error processing request. Please try again.'
        });
    }
};

// @desc    Reset password using token
// @route   PUT /api/auth/reset-password/:resetToken
// @access  Public
exports.resetPassword = async (req, res) => {
    try {
        const { resetToken } = req.params;
        const { password } = req.body;

        if (!password) {
            return res.status(400).json({
                success: false,
                message: 'Please provide new password'
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 6 characters long'
            });
        }

        // Hash the token from URL
        const hashedToken = crypto
            .createHash('sha256')
            .update(resetToken)
            .digest('hex');

        // Find user with valid token
        const user = await User.findOne({
            resetPasswordToken: hashedToken,
            resetPasswordExpire: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({
                success: false,
                message: 'Invalid or expired reset token. Please request a new one.'
            });
        }

        // Update password
        user.password = password;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpire = undefined;
        await user.save();

        // Generate new JWT token for auto-login
        const jwtToken = generateToken(user._id, user.email, user.role);

        res.status(200).json({
            success: true,
            message: 'Password reset successful. You can now login with your new password.',
            data: {
                token: jwtToken
            }
        });

    } catch (error) {
        console.error('Reset password error:', error);
        res.status(500).json({
            success: false,
            message: 'Error resetting password. Please try again.'
        });
    }
};

// @desc    Resend reset token (if expired)
// @route   POST /api/auth/resend-reset-token
// @access  Public
exports.resendResetToken = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: 'Please provide email address'
            });
        }

        const user = await User.findOne({ email });
        
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'No account found with this email'
            });
        }

        // Generate new token
        const resetToken = user.getResetPasswordToken();
        await user.save({ validateBeforeSave: false });

        // Send new email
        const emailSent = await sendResetPasswordEmail(
            user.email,
            resetToken,
            user.fullName.split(' ')[0]
        );

        if (!emailSent) {
            user.resetPasswordToken = undefined;
            user.resetPasswordExpire = undefined;
            await user.save({ validateBeforeSave: false });
            
            return res.status(500).json({
                success: false,
                message: 'Failed to send email. Please try again.'
            });
        }

        res.status(200).json({
            success: true,
            message: 'New reset link sent to your email. Expires in 10 minutes.'
        });

    } catch (error) {
        console.error('Resend error:', error);
        res.status(500).json({
            success: false,
            message: 'Error sending reset link'
        });
    }
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        
        res.status(200).json({
            success: true,
            data: { user }
        });
        
    } catch (error) {
        console.error('Get me error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching user data'
        });
    }
};

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
exports.logout = async (req, res) => {
    try {
        // JWT is stateless, so logout is handled client-side
        // This endpoint exists for logging purposes
        res.status(200).json({
            success: true,
            message: 'Logout successful. Please remove token from client.'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error during logout'
        });
    }
};

// @desc    Update user profile
// @route   PUT /api/auth/update-profile
// @access  Private
exports.updateProfile = async (req, res) => {
    try {
        const allowedUpdates = ['fullName', 'phoneNumber'];
        const updates = Object.keys(req.body);
        
        const isValidUpdate = updates.every(update => allowedUpdates.includes(update));
        
        if (!isValidUpdate) {
            return res.status(400).json({
                success: false,
                message: 'Invalid update fields. Allowed: fullName, phoneNumber'
            });
        }

        // Update user
        updates.forEach(update => {
            req.user[update] = req.body[update];
        });

        await req.user.save();

        res.status(200).json({
            success: true,
            message: 'Profile updated successfully',
            data: { 
                user: {
                    id: req.user._id,
                    fullName: req.user.fullName,
                    email: req.user.email,
                    phoneNumber: req.user.phoneNumber,
                    role: req.user.role
                }
            }
        });

    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating profile'
        });
    }
};

// @desc    Change password (when logged in)
// @route   POST /api/auth/change-password
// @access  Private
exports.changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                success: false,
                message: 'Please provide current and new password'
            });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'New password must be at least 6 characters long'
            });
        }

        // Get user with password
        const user = await User.findById(req.user._id).select('+password');
        
        // Verify current password
        const isMatch = await user.comparePassword(currentPassword);
        
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Current password is incorrect'
            });
        }

        // Update password
        user.password = newPassword;
        await user.save();

        res.status(200).json({
            success: true,
            message: 'Password changed successfully'
        });

    } catch (error) {
        console.error('Change password error:', error);
        res.status(500).json({
            success: false,
            message: 'Error changing password'
        });
    }
};