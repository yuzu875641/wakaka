    async getImageUrl(query) {
        const imageUrls = [];
        imageUrls.push(...await this.getImageURLFromSearch(this.getXXUrl(query), 'XXX'));
        imageUrls.push(...await this.getImageURLFromSearch(this.getBooruUrl(query), 'YANDERE'));
        imageUrls.push(...await this.getImageURLFromSearch(this.getPahealUrl(query), 'PAHEAL'));

        if (imageUrls.length === 0) {
            throw new Error("NO_RESULTS_FOUND");
        }
      
        console.log(imageUrls);

        return imageUrls[Math.floor(Math.random() * imageUrls.length)];
    }