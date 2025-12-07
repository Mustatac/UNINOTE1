module 0x1::NoteModule {
    use std::vector;
    use std::signer;
    use std::string;
    use sui::object::{Self, UID};
    use 0x1::Identity;

    /// Note object stores on-chain metadata and IPFS CID.
    struct Note has key {
        id: UID,
        uploader: address,
        cid: vector<u8>,        // ipfs cid as bytes
        course: vector<u8>,
        credits: u8,
        timestamp: u64,
        verified: bool,
        verifier: Option<address>,
    }

    public fun submit_note(account: &signer, cid: vector<u8>, course: vector<u8>, credits: u8, timestamp: u64) acquires Note {
        let addr = signer::address_of(account);
        // Only students can submit (basic check)
        assert!(Identity::is_student(addr), 1);

        let note = Note {
            id: UID::new(account),
            uploader: addr,
            cid,
            course,
            credits,
            timestamp,
            verified: false,
            verifier: Option::none<address>(),
        };
        move_to(account, note);
    }

    public fun verify_note(teacher: &signer, note_owner: address) acquires Note {
        let taddr = signer::address_of(teacher);
        assert!(Identity::is_teacher(taddr), 2);

        // get mutable reference to Note
        let ref_note = borrow_global_mut<Note>(note_owner);
        ref_note.verified = true;
        ref_note.verifier = Option::some(taddr);
    }

    public fun get_note_owner(addr: address): address acquires Note {
        let n = borrow_global<Note>(addr);
        n.uploader
    }
}
