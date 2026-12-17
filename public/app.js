const destinationsContainer = document.getElementById('destinations');
const categoryFilter = document.getElementById('categoryFilter');
const destinationForm = document.getElementById('destinationForm');
const formMessage = document.getElementById('formMessage');

async function loadDestinations(category = '') {
    destinationsContainer.textContent = 'Loading destinations...';

    try {
        let url = '/api/destinations';

        if (category) {
            url += `?category=${encodeURIComponent(category)}`;
        }

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error('Failed to load destinations');
        }

        const destinations = await response.json();

        displayDestinations(destinations);
    } catch (error) {
        destinationsContainer.textContent = error.message;
    }
}

function displayDestinations(destinations) {
    destinationsContainer.replaceChildren();

    if (destinations.length === 0) {
        destinationsContainer.textContent = 'No destinations found.';
        return;
    }

    destinations.forEach(destination => {
        const card = document.createElement('article');
        card.className = 'destination-card';

        const name = document.createElement('h3');
        name.textContent = destination.name;

        const country = document.createElement('p');
        country.textContent = `Country: ${destination.country}`;

        const category = document.createElement('p');
        category.textContent = `Category: ${destination.category}`;

        const price = document.createElement('p');
        price.textContent = `Estimated price: $${destination.price}`;

        const rating = document.createElement('p');
        rating.textContent = `Rating: ${destination.rating}/5`;

        const popular = document.createElement('p');
        popular.textContent = destination.popular
            ? 'Popular destination ⭐'
            : 'Less popular destination';

        card.append(name, country, category, price, rating, popular);
        destinationsContainer.appendChild(card);
    });
}

categoryFilter.addEventListener('change', () => {
    loadDestinations(categoryFilter.value);
});

destinationForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const newDestination = {
        name: document.getElementById('name').value.trim(),
        country: document.getElementById('country').value.trim(),
        category: document.getElementById('category').value,
        price: Number(document.getElementById('price').value),
        rating: Number(document.getElementById('rating').value),
        popular: document.getElementById('popular').value === 'true'
    };

    try {
        const response = await fetch('/api/destinations', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(newDestination)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || 'Failed to add destination');
        }

        formMessage.textContent = 'Destination added successfully!';
        formMessage.style.color = 'green';

        destinationForm.reset();

        categoryFilter.value = '';
        await loadDestinations();
    } catch (error) {
        formMessage.textContent = error.message;
        formMessage.style.color = 'red';
    }
});

loadDestinations();
