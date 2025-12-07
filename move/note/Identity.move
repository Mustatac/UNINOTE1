module 0x1::Identity {
    use std::signer;
    use std::string;
    use std::option::{Self, Option};
    use sui::object::{Self, UID};

    /// StudentIdentity and TeacherIdentity are non-transferable objects that mark on-chain identities.
    struct StudentIdentity has key {
        id: UID,
        owner: address,
        uni_email: vector<u8>,
    }

    struct TeacherIdentity has key {
        id: UID,
        owner: address,
        uni_email: vector<u8>,
    }

    public fun create_student_account(account: &signer, uni_email: vector<u8>) {
        let addr = signer::address_of(account);
        let ident = StudentIdentity { id: UID::new(account), owner: addr, uni_email };
        move_to(account, ident);
    }

    public fun create_teacher_account(account: &signer, uni_email: vector<u8>) {
        let addr = signer::address_of(account);
        let ident = TeacherIdentity { id: UID::new(account), owner: addr, uni_email };
        move_to(account, ident);
    }

    public fun is_student(addr: address): bool acquires StudentIdentity {
        exists<StudentIdentity>(addr)
    }

    public fun is_teacher(addr: address): bool acquires TeacherIdentity {
        exists<TeacherIdentity>(addr)
    }
}
