const mongoose = require('mongoose');

const problemSchema = new mongoose.Schema({

    // ✅ User isolation – every problem belongs to one user
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: false, // false so old problems without userId still work
        index: true
    },

    title: {
        type: String,
        required: true,
        trim: true
    },

    platform: {
        type: String,
        enum: ['LeetCode', 'GeeksforGeeks', 'CodeStudio', 'HackerRank', 'Other'],
        default: 'Other'
    },

    problemLink: {
        type: String,
        trim: true
    },

    problemNumber: {
        type: Number
    },

    difficulty: {
        type: String,
        enum: ['Easy', 'Medium', 'Hard'],
        required: true
    },

    topics: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Topic'
    }],

    status: {
        type: String,
        enum: ['Not Started', 'Attempted', 'Solved', 'Revision'],
        default: 'Not Started'
    },

    solutionLink: {
        type: String
    },

    timeComplexity: {
        type: String
    },

    spaceComplexity: {
        type: String
    },

    notes: {
        type: String
    },

    isFavorite: {
        type: Boolean,
        default: false
    },

    solvedAt: {
        type: Date
    }

}, {
    timestamps: true
});

const Problem = mongoose.model('Problem', problemSchema);

module.exports = Problem;