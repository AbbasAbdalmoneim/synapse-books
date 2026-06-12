require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const { supabaseAdmin } = require('../../lib/supabase.js');

async function main() {
    // Put book IDs here
    const bookIds = [
        "6c035589-6c32-4d10-b208-877c938fcefd",
        "9203567d-85c5-4907-8d20-58841272909b",
        "e3ca018a-4304-450c-ad79-d4eca1339e1b",
        "90314ce5-ab89-4fd5-8fa2-84d562fd6552",
        "6ccbd1e8-d688-4175-b618-a180333e356a",
        "a532ccd5-1165-413d-86af-2f5efc38b55c",
        "950b0bf1-1eac-4533-a443-3c1ef4b4f86d",
        "cc58e07c-e7f7-469a-93d2-b3f86e1b5d3b",
        "99a1bfc9-8aad-4563-8412-86ca3d716e91",
        "c9ff0317-fb09-4fef-935c-2ff13f01f013",
        "c6dfe8f8-c526-4b8c-9722-0d04a1d08afe",
        "2028d784-7e60-4037-b5a0-992e0b140d77",
        "640d7be8-7ced-4566-a793-fc21c06df5d8",
        "b060fe96-bf06-423b-9bee-3f2f52f1993e",
        "c808f00c-ae03-4748-8aac-87db738b9e51",
        "87d1239a-ac0f-4d7a-911c-db8c20d9f24b",
        "a7b85cd9-24b0-42bd-b8cb-95a5ac9281a2",
        "a82a140f-4845-4f05-bc20-61f9439b9e60",
        "ccac6e9d-92d2-4383-a7bd-df937f95e021",
        "801050d7-f022-4414-8e11-2a69092deda2",
        "2fd19a5a-7d78-4b63-9eda-ca3ce2fb021e",
        "4d7eb0b6-fdd6-4bbd-9d6e-c8d940334e6b"
    ];

    if (bookIds.length === 0) {
        console.log("No book IDs provided. Add IDs to the bookIds array.");
        process.exit(0);
    }

    console.log(`Attempting to delete chapters for ${bookIds.length} books...`);

    for (const id of bookIds) {
        const { error } = await supabaseAdmin
            .from('chapters')
            .delete()
            .eq('book_id', id);

        if (error) {
            console.error(`❌ Error deleting chapters for book ${id}:`, error.message);
        } else {
            console.log(`✅ Deleted chapters for book ${id}`);
        }
    }

    console.log("Done.");
    process.exit(0);
}

main();
