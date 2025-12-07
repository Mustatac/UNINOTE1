export function calculateStats(user, notes) {
    if (!user || user.role !== 'student') return null;

    const myNotes = notes.filter(n => n.uploader_address.includes(user.id));
    const totalUploads = myNotes.length;

    let uploadTokens = 0;
    myNotes.forEach(n => {
        if (Number(n.credits) >= 4) uploadTokens += 10;
        else if (Number(n.credits) >= 2) uploadTokens += 5;
        else uploadTokens += 2;
    });

    const totalLikes = myNotes.reduce((acc, curr) => acc + (curr.likes || 0), 0);
    const likeTokens = Math.floor(totalLikes / 10) * 0.5;

    const totalDownloads = myNotes.reduce((acc, curr) => acc + (curr.downloads || 0), 0);
    const downloadTokens = Math.floor(totalDownloads / 10) * 1.0;

    const verifiedCount = myNotes.filter(n => n.isVerified).length;
    const verifyTokens = verifiedCount * 1.0;

    let totalTokens = uploadTokens + likeTokens + verifyTokens + downloadTokens;

    const flaggedCount = myNotes.filter(n => n.isFlagged).length;
    if (flaggedCount > 0) totalTokens = totalTokens * 0.8;

    const verificationRate = totalUploads > 0 ? ((verifiedCount / totalUploads) * 100).toFixed(1) : 0;

    return { totalUploads, totalLikes, totalDownloads, verifiedCount, verificationRate, totalTokens, flaggedCount };
}
