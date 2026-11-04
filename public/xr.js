// request data from the server (GET requests) here, periodically

async function get_data() {
    let output = ""
    try {
        const response = await fetch("/api/get_sensor_data");

        const result = await response.json();

        output = result.data;

    } catch (error) {
        console.error("error fetching sensor data:", error);
    }

    return output;
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

const target = document.querySelector('#test-receive');


while(true) {
    target.textContent = await get_data();
    await sleep(100);
}


